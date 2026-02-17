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
          <span>ยอดรวมย้อนหลัง</span>
          <select v-model="range" @change="loadCharts">
            <option value="7d">7 วัน</option>
            <option value="30d">30 วัน</option>
            <option value="90d">90 วัน</option>
          </select>
        </div>

        <div class="chart-wrapper">
          <div v-if="loadingChart" class="chart-loading">กำลังโหลดกราฟ...</div>
          <canvas ref="revenueChart"></canvas>
        </div>
      </div>

      <!-- ================= TOP PRODUCTS TABLE ================= -->
      <div class="card">
        <div class="card-header">
          <span>สินค้าขายดี</span>
          <select v-model="selectedCategory" @change="loadTopProducts">
            <option value="">ทุกหมวดหมู่</option>
            <option v-for="c in categories" :key="c" :value="c">
              {{ c }}
            </option>
          </select>
        </div>

        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>สินค้า</th>
                <th>SKU</th>
                <th>หมวดหมู่</th>
                <th>ขายได้</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!topProducts.length">
                <td colspan="4" class="empty">ไม่มีข้อมูล</td>
              </tr>
              <tr v-for="p in topProducts" :key="p.sku">
                <td>{{ p.name }}</td>
                <td>{{ p.sku }}</td>
                <td>{{ p.category }}</td>
                <td>{{ p.qty }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ================= TABLES ================= -->
    <div class="table-grid">
      <div class="card clickable" @click="goToRequest">
        <div class="card-header">
          <span>สถานะคำร้อง</span>
          <select v-model="orderRange" @change="loadOrderStatusChart">
            <option value="7d">7 วัน</option>
            <option value="30d">30 วัน</option>
            <option value="90d">90 วัน</option>
          </select>
        </div>

        <div class="chart-wrapper">
          <canvas ref="orderStatusChart"></canvas>
        </div>
      </div>

      <div class="card clickable" @click="goToLowStock">
        <div class="card-header">
          <span>สินค้าใกล้หมด</span>
        </div>

        <div class="chart-wrapper">
          <canvas ref="lowStock"></canvas>
        </div>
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
      range: "7d",
      revenueChart: null,
      loadingChart: false,
      loadingSummary: true,
      orderStatusChart: null,
      orderRange: "7d",
      kpis: [],
      pendingOrders: [],
      lowStock: null,
      topProducts: [],
      selectedCategory: "",
      categories: [],
    };
  },

  methods: {
    async loadCharts() {
      this.loadingChart = true;

      const res = await api.get(`/dashboard/revenue?range=${this.range}`);
      const labels = res.data.map((d) => d._id);
      const values = res.data.map((d) => d.total);

      if (this.revenueChart) this.revenueChart.destroy();

      this.revenueChart = new Chart(this.$refs.revenueChart, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Revenue",
              data: values,
              tension: 0.4,
              borderWidth: 2,
            },
          ],
        },
        options: {
          animation: false,
          responsive: true,
          maintainAspectRatio: false,
        },
      });

      this.loadingChart = false;
    },

    async loadOrderStatusChart() {
      const res = await api.get(
        `/dashboard/order-status?range=${this.orderRange}`
      );

      const statuses = ["pending", "confirmed", "cancelled"];

      const values = statuses.map((status) => {
        const found = res.data.find((d) => d._id === status);
        return found ? found.total : 0;
      });

      if (this.orderStatusChart) this.orderStatusChart.destroy();

      this.orderStatusChart = new Chart(this.$refs.orderStatusChart, {
        type: "bar",
        data: {
          labels: ["Pending", "สำเร็จ", "ไม่สำเร็จ"],
          datasets: [
            {
              label: "จำนวนคำร้อง",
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

    async loadlowStock() {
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

    goToLowStock() {
      this.$router.push({
        path: "/main/stock/stock-overview",
        query: { status: "warning" },
      });
    },

    goToRequest() {
      this.$router.push("/main/request");
    },

    async loadTopProducts() {
      const q = this.selectedCategory
        ? `?category=${this.selectedCategory}`
        : "";
      this.topProducts = (
        await api.get(`/dashboard/top-products-table${q}`)
      ).data;
    },

    async loadCategories() {
      this.categories = (await api.get("/categories")).data.map((c) => c.name);
    },
  },

  mounted() {
    this.loadSummary();
    this.loadPendingOrders();
    this.loadlowStock();
    this.loadCategories();
    this.loadTopProducts();
    this.loadCharts();
    this.loadOrderStatusChart();
  },

  beforeUnmount() {
  if (this.revenueChart) {
    this.revenueChart.stop();
    this.revenueChart.destroy();
    this.revenueChart = null;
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
}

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
  height: 320px;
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
  grid-template-columns: 2fr 1fr;
  gap: 18px;
}

.table-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

/* ===== Chart Fix ===== */
.chart-grid .card {
  height: 320px;
  overflow: hidden;
}

.chart-wrapper {
  position: relative;
  flex: 1;
  min-height: 250px;
}

.chart-wrapper canvas {
  position: absolute;
  inset: 0;
}

.card.clickable {
  cursor: pointer;
}

.card.clickable:hover {
  transform: translateY(-2px);
  border-color: #3b82f6;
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
</style>