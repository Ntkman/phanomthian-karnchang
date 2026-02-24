const { Product } = require('../models/product.model');
const Order = require('../models/orders.model');
const Employee = require('../models/employee.model');

// GET /api/dashboard/summary
// GET /api/dashboard/summary
exports.getSummary = async (req, res) => {
  try {

    // ===== วันนี้ =====
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const [
      totalProducts,
      totalEmployees,
      pendingOrders,
      lowStock,
      todayOrders,
      revenueAgg
    ] = await Promise.all([
      Product.countDocuments(),
      Employee.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Product.countDocuments({ quantity: { $lte: 5 } }),
      Order.countDocuments({ createdAt: { $gte: start, $lte: end } }),
      Order.aggregate([
        {
          $match: {
            status: 'confirmed',
            createdAt: { $gte: start, $lte: end }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" }
          }
        }
      ])
    ]);

    const todayRevenue = revenueAgg[0]?.total || 0;

    res.json({
      totalProducts,
      totalEmployees,
      pendingOrders,
      lowStock,
      todayOrders,
      todayRevenue
    });

  } catch (err) {
    console.error("getSummary error:", err);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dashboard/revenue?range=7d|30d|90d
exports.getRevenueChart = async (req, res) => {
  try {
    const range = req.query.range || '7d';

    let days = 7;
    if (range === '30d') days = 30;
    if (range === '90d') days = 90;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days + 1);
    startDate.setHours(0, 0, 0, 0);

    const data = await Order.aggregate([
      {
        $match: {
          status: 'confirmed',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          total: { $sum: "$totalAmount" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dashboard/top-products
exports.getTopProducts = async (req, res) => {
  try {
    const data = await Order.aggregate([
  { $match: { status: "confirmed" } },
  { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productName",
          qty: { $sum: "$items.quantity" }
        }
      },
      { $sort: { qty: -1 } },
      { $limit: 5 }
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dashboard/pending-orders
exports.getPendingOrders = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'pending' })
      .populate('employeeId', 'employeeName')
      .sort({ createdAt: -1 })

    const result = orders.map(o => ({
      id: o._id,
      employee: o.employeeId?.employeeName || 'Unknown',
      total: o.totalAmount,
      date: o.createdAt.toLocaleDateString('th-TH')
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dashboard/low-stock
exports.getLowStock = async (req, res) => {
  try {
    const data = await Product.find({ quantity: { $lt: 5 } })
      .sort({ quantity: 1 })
      .limit(10);

    res.json(data.map(p => ({
      name: p.productName,
      qty: p.quantity
    })));

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dashboard/top-products-table?category=Engine Oil
exports.getTopProductsTable = async (req, res) => {
 try {
    const { category, startDate, endDate } = req.query;

    const match = { status: "confirmed" };

    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  match.createdAt.$gte = start;
}

if (endDate) {
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);
  match.createdAt.$lte = end;
}
    }

    const pipeline = [
      { $match: match },
      { $unwind: "$items" },

      // join กับ product เพื่อเอา category จริง
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "product"
        }
      },
      { $unwind: "$product" },
    ];

    // ถ้ามีเลือก category ให้ filter
    if (category) {
      pipeline.push({
        $match: {
          "product.category": category
        }
      });
    }

    pipeline.push(
      {
        $group: {
          _id: {
            productId: "$items.product",
            name: "$items.productName",
            sku: "$product.sku",
            category: "$product.category"
          },
          totalQty: { $sum: "$items.quantity" }
        }
      },
      { $sort: { totalQty: -1 } },
      { $limit: 10 }
    );

    const result = await Order.aggregate(pipeline);

    res.json(result.map(r => ({
      name: r._id.name,
      sku: r._id.sku,
      category: r._id.category,
      qty: r.totalQty
    })));

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
  };
exports.getRevenueDrill = async (req, res) => {
  try {
    const { level = "quarter", year, quarter, month, compare } = req.query;

    const baseYear = parseInt(year) || new Date().getFullYear();
    const compareYears = compare ? compare.split(",").map(Number) : [];
    const years = [baseYear, ...compareYears];

    const datasets = [];
    let labels = [];

    for (const y of years) {
      const match = {
        status: "confirmed",
        $expr: {
          $eq: [
            { $year: { date: "$createdAt", timezone: "Asia/Bangkok" } },
            y
          ]
        }
      };

      // ================= LEVEL LOGIC =================
      let groupId = {};
      let sort = {};

      if (level === "quarter") {
        labels = ["Q1", "Q2", "Q3", "Q4"];

        groupId = {
          q: {
            $ceil: {
              $divide: [
                { $month: { date: "$createdAt", timezone: "Asia/Bangkok" } },
                3
              ]
            }
          }
        };
        sort = { "_id.q": 1 };
      }

      if (level === "month") {
        labels = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

        match.$expr = {
          $and: [
            { $eq: [{ $year: { date: "$createdAt", timezone: "Asia/Bangkok" } }, y] },
            {
              $eq: [
                {
                  $ceil: {
                    $divide: [
                      { $month: { date: "$createdAt", timezone: "Asia/Bangkok" } },
                      3
                    ]
                  }
                },
                parseInt(quarter)
              ]
            }
          ]
        };

        groupId = {
          m: { $month: { date: "$createdAt", timezone: "Asia/Bangkok" } }
        };
        sort = { "_id.m": 1 };
      }

      if (level === "day") {
        const daysInMonth = new Date(y, month, 0).getDate();
        labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`);

        match.$expr = {
          $and: [
            { $eq: [{ $year: { date: "$createdAt", timezone: "Asia/Bangkok" } }, y] },
            { $eq: [{ $month: { date: "$createdAt", timezone: "Asia/Bangkok" } }, parseInt(month)] }
          ]
        };

        groupId = {
          d: { $dayOfMonth: { date: "$createdAt", timezone: "Asia/Bangkok" } }
        };
        sort = { "_id.d": 1 };
      }

      // ================= AGGREGATE =================
      const result = await Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: groupId,
            total: { $sum: "$totalAmount" }
          }
        },
        { $sort: sort }
      ]);

      // ================= FILL ZERO VALUES =================
      const data = Array(labels.length).fill(0);

      result.forEach(r => {
        let index = 0;

        if (level === "quarter") index = r._id.q - 1;
        if (level === "month") index = r._id.m - 1;
        if (level === "day") index = r._id.d - 1;

        data[index] = r.total;
      });

      datasets.push({
        year: y,
        data
      });
    }

    res.json({ labels, datasets });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOrderStatusChart = async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;

    const match = {
  status: { $in: ["confirmed", "cancelled"] }
};

    // ===== Filter Status =====
    if (status) {
      match.status = status;
    }

    // ===== Filter Date Range =====
    if (startDate || endDate) {
  match.createdAt = {};
  if (startDate) {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  match.createdAt.$gte = start;
}

if (endDate) {
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);
  match.createdAt.$lte = end;
}
}

    const data = await Order.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$status",
          total: { $sum: 1 }
        }
      }
    ]);

    res.json(data);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTopRejectReasons = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const match = {
      status: "cancelled",
      rejectReason: { $ne: null }
    };

    if (startDate || endDate) {
  match.createdAt = {};

  if (startDate) {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  match.createdAt.$gte = start;
}

if (endDate) {
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);
  match.createdAt.$lte = end;
}
}

    const topReasons = await Order.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$rejectReason",
          total: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } },
      { $limit: 4 }
    ]);

    res.json(topReasons);

  } catch (error) {
    res.status(500).json({
      message: "โหลด Top Reject Reasons ไม่สำเร็จ",
      error: error.message
    });
  }
};