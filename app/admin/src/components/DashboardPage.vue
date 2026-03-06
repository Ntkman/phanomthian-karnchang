<template>
  <div class="dashboard">
    <!-- ================= KPI ================= -->
    <div class="kpi-grid">
      <div
        class="kpi-card clickable"
        v-for="k in kpis"
        :key="k.label"
        @click="$router.push(k.route)"
      >
        <div class="kpi-content">
          <div class="value">{{ k.value }}</div>
          <div class="label">{{ k.label }}</div>
          <div class="kpi-action">ดูรายละเอียด →</div>
        </div>
      </div>
    </div>

    <!-- ================= CHART ================= -->
    <div class="chart-grid">
      <div class="card">
        <div class="card-header">
          <span>รายได้ตามช่วงเวลา</span>

          <div style="display: flex; gap: 8px; align-items: center">
            <button v-if="level !== 'quarter'" class="back-btn" @click="goBack">
              <span class="arrow">←</span>
              ย้อนกลับ
            </button>

            <select v-model="year">
              <option v-for="i in 5" :key="i" :value="currentYear - (i - 1)">
                {{ currentYear - (i - 1) }}
              </option>
            </select>
            <div class="compare-box">
              <span class="compare-label">เปรียบเทียบ:</span>

              <label v-for="i in 5" :key="'cmp-' + i" class="compare-item">
                <input
                  type="checkbox"
                  :value="currentYear - (i - 1)"
                  v-model="compareYears"
                  :disabled="currentYear - (i - 1) === year"
                />
                {{ currentYear - (i - 1) }}
              </label>
            </div>
            <button class="expand-btn" @click="openFullscreen('revenue')">
              ⛶
            </button>
          </div>
        </div>

        <div class="chart-wrapper">
          <div v-if="loadingChart" class="chart-loading">กำลังโหลดกราฟ...</div>
          <canvas
            ref="revenueChart"
            :key="level + '-' + year + '-' + quarter + '-' + month"
          />
        </div>
      </div>
    </div>

    <!-- ================= TABLES ================= -->
    <div class="table-grid">
      <div class="card clickable">
        <div class="card-header">
          <span>สถานะคำร้อง</span>
          <div style="display: flex; gap: 10px; flex-wrap: wrap">
            <select
              v-model="orderFilters.status"
              @change="handleOrderFilterChange"
            >
              <option value="">สถานะทั้งหมด</option>
              <option value="confirmed">ยืนยันแล้ว</option>
              <option value="cancelled">ยกเลิกแล้ว</option>
            </select>
            <input
              type="date"
              v-model="orderFilters.startDate"
              @change="handleOrderFilterChange"
            />

            <input
              type="date"
              v-model="orderFilters.endDate"
              @change="handleOrderFilterChange"
            />
            <button class="expand-btn" @click="openFullscreen('orderStatus')">
              ⛶
            </button>
          </div>
        </div>

        <div class="chart-wrapper stacked-chart">
          <div class="main-chart">
            <canvas ref="orderStatusChart"></canvas>
          </div>

          <div class="sub-title">หมายเหตุที่พบบ่อย</div>

          <div class="sub-chart">
            <canvas ref="rejectReasonChart"></canvas>
          </div>
        </div>
      </div>

      <!-- ================= TOP PRODUCTS TABLE ================= -->
      <div class="card">
        <div class="card-header">
          <span>อะไหล่ใช้บ่อย</span>

          <div style="display: flex; gap: 8px">
            <!-- Category Filter -->
            <select v-model="selectedCategory" @change="loadTopProducts">
              <option value="">ทุกหมวดหมู่</option>
              <option v-for="c in categories" :key="c" :value="c">
                {{ c }}
              </option>
            </select>

            <!-- Top N Filter -->
            <select v-model="topLimit" @change="loadTopProducts">
              <option :value="5">Top 5</option>
              <option :value="10">Top 10</option>
            </select>
            <input
              type="date"
              v-model="topStartDate"
              @change="loadTopProducts"
            />
            <input type="date" v-model="topEndDate" @change="loadTopProducts" />
          </div>
          <button class="expand-btn" @click="openFullscreen('topProducts')">
            ⛶
          </button>
        </div>

        <div class="chart-wrapper">
          <canvas ref="topProductsChart"></canvas>
        </div>
      </div>
    </div>
    <div v-if="isFullscreen" class="fullscreen-overlay">
      <div class="fullscreen-card">
        <div class="fullscreen-header">
          <span>แสดงผลแบบเต็มหน้าจอ</span>
          <button @click="closeFullscreen">✕</button>
        </div>

        <canvas ref="fullscreenCanvas"></canvas>
      </div>
    </div>
  </div>
</template>

<script>
import api from "@/services/api";
import Chart from "chart.js/auto";

export default {
  name: "DashboardPage",

  data() {
    return {
      // ===== Drilldown State =====
      level: "quarter",
      year: new Date().getFullYear(),
      currentYear: new Date().getFullYear(),
      quarter: null,
      month: null,
      compareYears: [],
      requestId: 0,
      // ===== Top Products =====
      topProductsChart: null,
      topLimit: 5,
      rejectReasonChart: null,
      // ===== Chart Lifecycle Control =====
      revenueChart: null,
      loadingChart: false,
      chartReady: false, // ⭐ สำคัญมาก (fix crash)
      topStartDate: "",
      topEndDate: "",
      // ===== Other Data =====
      loadingSummary: true,
      orderStatusChart: null,
      orderRange: "7d",
      kpis: [],
      pendingOrders: [],
      lowStock: null,
      topProducts: [],
      selectedCategory: "",
      categories: [],

      isFullscreen: false,
      fullscreenChart: null, // 'revenue' | 'topProducts'
      fullscreenChartInstance: null,
      orderFilters: {
        status: "",
        startDate: "",
        endDate: "",
      },
    };
  },

  /* ================= WATCHERS ================= */
  watch: {
    year() {
      this.resetDrilldown();
      this.loadRevenue();
    },
    compareYears() {
      this.loadRevenue();
    },
  },

  /* ================= METHODS ================= */
  methods: {
    /* ---------- Reset Drilldown ---------- */
    resetDrilldown() {
      this.level = "quarter";
      this.quarter = null;
      this.month = null;
    },

    /* ---------- Load Revenue Chart ---------- */
    async loadRevenue() {
      this.requestId++;
      const currentRequest = this.requestId;

      if (this.loadingChart) return;
      this.loadingChart = true;
      this.chartReady = false;

      const params = new URLSearchParams({
        level: this.level,
        year: this.year,
      });

      if (this.quarter) params.append("quarter", this.quarter);
      if (this.month) params.append("month", this.month);
      if (this.compareYears.length)
        params.append("compare", this.compareYears.join(","));

      const res = await api.get(`/dashboard/revenue-drill?${params}`);

      // 🔥 ถ้ามี request ใหม่เกิดขึ้น → ทิ้ง response เก่า
      if (currentRequest !== this.requestId) return;

      const datasets = res.data.datasets.map((d) => ({
        label: d.year,
        data: d.data,
        tension: 0.4,
        borderWidth: 2,
      }));

      /* ---------- Destroy Old Chart ---------- */
      if (this.revenueChart) {
        this.revenueChart.destroy();
        this.revenueChart = null;
      }

      await this.$nextTick();

      if (!this.$refs.revenueChart) return;

      /* ---------- Create New Chart ---------- */
      this.revenueChart = new Chart(this.$refs.revenueChart, {
        type: "line",
        data: {
          labels: res.data.labels,
          datasets,
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,

          scales: {
            x: {
              title: {
                display: true,
                text: this.getXAxisLabel(),
                color: "#ffffff", // ✅ เพิ่มตรงนี้
              },
              ticks: { color: "#ffffff" }, // เปลี่ยนจาก e5e7eb
              grid: { color: "rgba(255,255,255,0.05)" },
            },
            y: {
              title: {
                display: true,
                text: "รายได้ (บาท)",
                color: "#ffffff", // ✅ เพิ่มตรงนี้
              },
              ticks: {
                callback: (value) => `฿${value.toLocaleString()}`,
                color: "#ffffff",
              },
              grid: { color: "rgba(255,255,255,0.05)" },
            },
          },

          plugins: {
            legend: {
              labels: {
                color: "#ffffff", // ✅ ทำให้ legend เป็นสีขาว
              },
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const value = context.parsed.y || 0;
                  return `ยอดขาย: ฿${value.toLocaleString()}`;
                },
              },
            },
          },

          onClick: (evt, elements) => {
            if (this.loadingChart) return;
            if (!elements.length) return;

            const index = elements[0].index;

            if (this.level === "quarter") {
              this.level = "month";
              this.quarter = index + 1;
            } else if (this.level === "month") {
              this.level = "day";
              this.month = index + 1;
            }

            this.loadRevenue();
          },
        },
      });

      this.chartReady = true;
      this.loadingChart = false;
    },
    handleOrderFilterChange() {
      this.loadOrderStatusChart();
      this.loadTopRejectReasons();
    },

    /* ---------- Back Drilldown ---------- */
    goBack() {
      if (!this.chartReady) return;

      if (this.level === "day") {
        this.level = "month";
        this.month = null;
      } else if (this.level === "month") {
        this.level = "quarter";
        this.quarter = null;
      }

      this.loadRevenue();
    },

    async loadOrderStatusChart() {
      const params = new URLSearchParams();

      if (this.orderFilters.status)
        params.append("status", this.orderFilters.status);

      if (this.orderFilters.startDate)
        params.append("startDate", this.orderFilters.startDate);

      if (this.orderFilters.endDate)
        params.append("endDate", this.orderFilters.endDate);

      const res = await api.get(`/dashboard/order-status?${params.toString()}`);

      const filteredData = res.data.filter((d) =>
        ["confirmed", "cancelled"].includes(d._id)
      );

      const labels = filteredData.map((d) =>
        d._id === "confirmed" ? "ยืนยันแล้ว" : "ยกเลิกแล้ว"
      );

      const values = filteredData.map((d) => d.total);
      const backgroundColors = filteredData.map((d) =>
        d._id === "confirmed" ? "#22c55e" : "#DF6A6A"
      );
      if (this.orderStatusChart) {
        this.orderStatusChart.destroy();
      }

      this.orderStatusChart = new Chart(this.$refs.orderStatusChart, {
        type: "doughnut",
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: backgroundColors,
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                color: "#e5e7eb",
                font: { size: 12 },
              },
            },
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const total = values.reduce((a, b) => a + b, 0);
                  const value = ctx.parsed;
                  const percent = total
                    ? ((value / total) * 100).toFixed(1)
                    : 0;

                  return `${ctx.label} : ${value} รายการ (${percent}%)`;
                },
              },
            },
          },
        },
      });
    },
    async loadSummary() {
      const res = await api.get("/dashboard/summary");

      this.kpis = [
        {
          label: "สินค้าทั้งหมด",
          value: res.data.totalProducts,
          route: "/main/product/productslist",
        },
        {
          label: "สินค้าใกล้หมด",
          value: res.data.lowStock,
          route: {
            path: "/main/stock/stock-overview",
            query: { status: "warning" },
          },
        },
        {
          label: "คำสั่งซื้อวันนี้",
          value: res.data.todayOrders,
          route: "/main/request",
        },
        {
          label: "ยอดรวมวันนี้",
          value: `฿${res.data.todayRevenue.toLocaleString()}`,
          route: "/main/request/history",
        },
        {
          label: "พนักงานทั้งหมด",
          value: res.data.totalEmployees,
          route: "/main/employee/manage",
        },
        {
          label: "Pending Orders",
          value: res.data.pendingOrders,
          route: "/main/request",
        },
      ];

      this.loadingSummary = false;
    },

    async loadPendingOrders() {
      this.pendingOrders = (await api.get("/dashboard/pending-orders")).data;
    },

    async loadLowStock() {
      const res = await api.get("/dashboard/low-stock-chart");

      const labels = res.data.map((p) => p.name);
      const values = res.data.map((p) => p.qty);

      this.$nextTick(() => {
        if (!this.$refs.lowStock) return;
        if (this.lowStock) this.lowStock.destroy();

        this.lowStock = new Chart(this.$refs.lowStock, {
          type: "bar",
          data: {
            labels,
            datasets: [
              {
                label: "จำนวนคงเหลือ",
                data: values,
                borderWidth: 2,
              },
            ],
          },
          options: {
            responsive: true,
            animation: false,
            maintainAspectRatio: false,
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  precision: 0,
                  stepSize: 1,
                },
              },
            },
          },
        });
      });
    },

    async loadTopProducts() {
      const params = new URLSearchParams();

      if (this.selectedCategory)
        params.append("category", this.selectedCategory);

      if (this.topStartDate) params.append("startDate", this.topStartDate);

      if (this.topEndDate) params.append("endDate", this.topEndDate);

      const res = await api.get(
        `/dashboard/top-products-table?${params.toString()}`
      );

      const data = res.data
        .sort((a, b) => b.qty - a.qty)
        .slice(0, this.topLimit);

      const labels = data.map((p) => p.name);
      const values = data.map((p) => p.qty);

      if (this.topProductsChart) {
        this.topProductsChart.destroy();
      }

      await this.$nextTick();

      this.topProductsChart = new Chart(this.$refs.topProductsChart, {
        type: "bar",
        data: {
          labels,
          datasets: [
            {
              label: "จำนวนที่ขายได้",
              data: values,
              borderWidth: 1,
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          animation: false,

          plugins: {
            legend: {
              labels: {
                color: "#e5e7eb",
              },
            },
          },

          scales: {
            x: {
              ticks: {
                color: "#e5e7eb",
              },
              grid: {
                color: "rgba(255,255,255,0.05)",
              },
            },
            y: {
              ticks: {
                color: "#e5e7eb",
              },
              grid: {
                display: false,
              },
            },
          },
        },
      });
    },

    async loadCategories() {
      this.categories = (await api.get("/categories")).data.map((c) => c.name);
    },

    getXAxisLabel() {
      if (this.level === "quarter") return "ไตรมาส";
      if (this.level === "month") return "เดือน";
      if (this.level === "day") return "วันที่";
      return "";
    },
    openFullscreen(type) {
      this.fullscreenChart = type;
      this.isFullscreen = true;

      this.$nextTick(() => {
        let sourceChart = null;

        if (type === "revenue") {
          sourceChart = this.revenueChart;
        } else if (type === "topProducts") {
          sourceChart = this.topProductsChart;
        } else if (type === "orderStatus") {
          sourceChart = this.orderStatusChart;
        }

        if (!sourceChart) return;

        if (this.fullscreenChartInstance) {
          this.fullscreenChartInstance.destroy();
        }

        this.fullscreenChartInstance = new Chart(this.$refs.fullscreenCanvas, {
          type: sourceChart.config.type,
          data: JSON.parse(JSON.stringify(sourceChart.data)),
          options: JSON.parse(JSON.stringify(sourceChart.options)),
        });
      });
    },

    closeFullscreen() {
      if (this.fullscreenChartInstance) {
        this.fullscreenChartInstance.destroy();
        this.fullscreenChartInstance = null;
      }
      this.isFullscreen = false;
    },
    async loadTopRejectReasons() {
      const params = new URLSearchParams();
      if (this.orderFilters.startDate)
        params.append("startDate", this.orderFilters.startDate);

      if (this.orderFilters.endDate)
        params.append("endDate", this.orderFilters.endDate);

      const res = await api.get(
        `/dashboard/top-reject-reasons?${params.toString()}`
      );

      const labels = res.data.map((r) => r._id || "ไม่ระบุ");
      const values = res.data.map((r) => r.total);

      if (this.rejectReasonChart) {
        this.rejectReasonChart.destroy();
      }

      await this.$nextTick();

      this.rejectReasonChart = new Chart(this.$refs.rejectReasonChart, {
        type: "bar",
        data: {
          labels,
          datasets: [
            {
              label: "จำนวนครั้ง",
              data: values,
              borderWidth: 1,
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          animation: false,

          plugins: {
            legend: { display: false },
          },

          scales: {
            x: {
              beginAtZero: true,
              ticks: {
                precision: 0,
                color: "#ffffff", // ✅ ตัวเลขด้านล่าง
              },
              grid: {
                color: "rgba(255,255,255,0.05)",
              },
            },

            y: {
              ticks: {
                color: "#ffffff", // ✅ ตัวหนังสือเหตุผล (ฝั่งซ้าย)
              },
              grid: {
                display: false,
              },
            },
          },
        },
      });
    },
  },

  /* ================= LIFECYCLE ================= */
  mounted() {
    this.loadSummary();
    this.loadPendingOrders();
    this.loadLowStock();
    this.loadCategories();
    this.loadTopProducts();
    this.loadRevenue();
    this.loadOrderStatusChart();
    this.loadTopRejectReasons();
  },

  beforeUnmount() {
    if (this.revenueChart) {
      this.revenueChart.stop();
      this.revenueChart.destroy();
      this.revenueChart = null;
    }
    if (this.topProductsChart) {
      this.topProductsChart.destroy();
    }
    if (this.fullscreenChartInstance) {
      this.fullscreenChartInstance.destroy();
    }
    if (this.orderStatusChart) {
      this.orderStatusChart.stop();
      this.orderStatusChart.destroy();
      this.orderStatusChart = null;
    }

    if (this.lowStock) {
      this.lowStock.stop();
      this.lowStock.destroy();
      this.lowStock = null;
    }

    if (this.rejectReasonChart) {
      this.rejectReasonChart.destroy();
    }
  },
};
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 22px;
  color: #ffffff;
}

/* ===== KPI ===== */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
}

.kpi-card.clickable {
  cursor: pointer;
}

.kpi-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kpi-action {
  margin-top: 6px;
  font-size: 12px;
  color: #60a5fa;
  opacity: 0;
  transition: 0.2s ease;
}

.kpi-card:hover .kpi-action {
  opacity: 1;
}

.kpi-card {
  background: #27293d;
  padding: 16px 18px;
  border-radius: 16px;
  display: flex;
  gap: 12px;
  align-items: center;
  border: 1px solid #2f3149;
  transition: all 0.25s ease;
}

.kpi-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}

.value {
  font-size: 24px;
  font-weight: 700;
}

.label {
  font-size: 13px;
  color: #cbd5e1;
}

/* ===== Cards ===== */
.card {
  background: #27293d;
  border-radius: 16px;
  padding: 18px;
  border: 1px solid #2f3149;
  transition: all 0.25s ease;

  /* สำคัญมาก: ทำให้ table-scroll ทำงาน */
  display: flex;
  flex-direction: column;
}

.card:hover {
  transform: translateY(-2px);
  border-color: #3b82f6;
}

/* จำกัดความสูง card ตารางล่าง */
.table-grid .card {
  min-height: 380px;
  height: auto;
}

/* ===== Header ===== */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  color: #ffffff;
  font-weight: 600;
  font-size: 15px;
}

/* ===== Layout ===== */
.chart-grid {
  display: grid;
  grid-template-columns: 1fr; /* ⭐ เท่ากัน */
}

.table-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

/* ===== Chart Fix ===== */
.chart-grid .card {
  height: 380px; /* ⭐ เพิ่มความสูง */
  display: flex;
  flex-direction: column;
}

.chart-wrapper {
  position: relative;
  flex: 1;
  padding: 10px;
  min-height: 260px;
}

.chart-wrapper canvas {
  position: absolute;
  inset: 0;
}

/* ===== Table ===== */
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

th {
  padding: 12px 10px;
  border-bottom: 1px solid #2f3149;
  color: #ffffff;
  font-weight: 600;
}

td {
  padding: 12px 10px;
  border-bottom: 1px solid #2f3149;
  color: #e5e7eb;
}

tbody tr:hover {
  background: rgba(255, 255, 255, 0.03);
}

/* ===== Scrollable table ===== */
.table-scroll {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}

/* sticky header */
.table-scroll thead th {
  position: sticky;
  top: 0;
  background: #27293d;
  z-index: 2;
}

/* custom scrollbar */
.table-scroll::-webkit-scrollbar {
  width: 6px;
}

.table-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.table-scroll::-webkit-scrollbar-thumb {
  background: #3b82f6;
  border-radius: 10px;
}

/* ===== Status ===== */
.danger {
  color: #f87171;
  font-weight: 600;
}

/* ===== Select ===== */
select {
  background: #1f2233;
  color: #ffffff;
  border: 1px solid #2f3149;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 13px;
}

select:focus {
  outline: none;
  border-color: #3b82f6;
}
.compare-box {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: 12px;
}

.compare-label {
  font-size: 12px;
  color: #9ca3af;
}

.compare-item {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
  color: #e5e7eb;
}

.compare-item input {
  accent-color: #3b82f6;
  cursor: pointer;
}
/* ===== Back Button ===== */
.back-btn {
  display: flex;
  align-items: center;
  gap: 6px;

  padding: 6px 12px;
  border-radius: 8px;

  background: #1f2233;
  border: 1px solid #2f3149;

  color: #e5e7eb;
  font-size: 13px;
  cursor: pointer;

  transition: all 0.2s ease;
}

.back-btn:hover {
  background: #2a2d44;
  border-color: #3b82f6;
  color: #ffffff;
  transform: translateY(-1px);
}

.back-btn:active {
  transform: translateY(0);
}

.arrow {
  font-size: 14px;
  color: #60a5fa;
}
@media (max-width: 1200px) {
  .chart-grid {
    grid-template-columns: 1fr;
  }

  .chart-grid .card {
    height: 360px;
  }
}
.expand-btn {
  background: transparent;
  border: 1px solid #3b82f6;
  color: #3b82f6;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.expand-btn:hover {
  background: #3b82f6;
  color: white;
}

.fullscreen-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.fullscreen-card {
  width: 90%;
  height: 85%;
  background: #27293d;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.fullscreen-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
}

.fullscreen-card canvas {
  flex: 1;
}

.dual-chart {
  display: flex;
  gap: 10px;
}

.half-chart {
  flex: 1;
  position: relative;
}

.stacked-chart {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.main-chart {
  position: relative;
  height: 160px;
}

.sub-title {
  font-size: 13px;
  font-weight: 600;
  color: #cbd5e1;
  margin-top: 4px;
}

.sub-chart {
  position: relative;
  height: 120px;
}

input[type="date"] {
  background: #1f2233;
  color: #ffffff;
  border: 1px solid #2f3149;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 13px;
}

input[type="date"]:focus {
  outline: none;
  border-color: #3b82f6;
}

input[type="date"]::-webkit-calendar-picker-indicator {
  filter: invert(1);
  opacity: 0.8;
  cursor: pointer;
}

</style>