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
          <span>อะไหล่ขายดี</span>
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
                <th>อะไหล่</th>
                <th>รหัสสินค้า</th>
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
      <div class="card">
        <div class="card-header">คำสั่งซื้อที่รอดำเนินการ</div>
        <table>
          <thead>
            <tr>
              <th>คำสั่งซื้อ</th>
              <th>พนักงาน</th>
              <th>จำนวน</th>
              <th>วันที่</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!pendingOrders.length">
              <td colspan="4" class="empty">ไม่มีคำสั่งซื้อค้าง</td>
            </tr>
            <tr v-for="o in pendingOrders" :key="o.id">
              <td>#{{ o.id }}</td>
              <td>{{ o.employee }}</td>
              <td>฿{{ o.total }}</td>
              <td>{{ o.date }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <div class="card-header">อะไหล่ใกล้หมด</div>
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>อะไหล่</th>
                <th>จำนวน</th>
                <th>SKU</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!lowStock.length">
                <td colspan="3" class="empty">สต๊อกยังปกติ</td>
              </tr>
              <tr v-for="p in lowStock" :key="p.sku">
                <td>{{ p.name }}</td>
                <td class="danger">{{ p.qty }}</td>
                <td>{{ p.sku }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import api from '@/services/api'
import Chart from 'chart.js/auto'

export default {
  name: "DashboardPage",
  data() {
    return {
      range: "7d",
      revenueChart: null,
      loadingChart: false,
      loadingSummary: true,

      kpis: [],
      pendingOrders: [],
      lowStock: [],
      topProducts: [],
      selectedCategory: "",
      categories: [],
    }
  },

  methods: {
    async loadCharts() {
      this.loadingChart = true

      const res = await api.get(`/dashboard/revenue?range=${this.range}`)
      const labels = res.data.map(d => d._id)
      const values = res.data.map(d => d.total)

      if (this.revenueChart) this.revenueChart.destroy()

      this.revenueChart = new Chart(this.$refs.revenueChart, {
        type: "line",
        data: {
          labels,
          datasets: [{
            label: "ยอดขาย",
            data: values,
            tension: 0.4,
            borderWidth: 2,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      })

      this.loadingChart = false
    },

    async loadSummary() {
      const res = await api.get('/dashboard/summary')

      this.kpis = [
        { label: "อะไหล่ทั้งหมด", value: res.data.totalProducts, route: "/main/product/productslist" },
        { label: "อะไหล่ใกล้หมด", value: res.data.lowStock, route: "/main/stock/stock-overview" },
        { label: "คำสั่งซื้อวันนี้", value: res.data.todayOrders, route: "/main/request" },
        { label: "ยอดรวมวันนี้", value: `฿${res.data.todayRevenue.toLocaleString()}`, route: "/main/request/history" },
        { label: "พนักงานทั้งหมด", value: res.data.totalEmployees, route: "/main/employee/manage" },
        { label: "คำสั่งซื้อที่รอดำเนินการ", value: res.data.pendingOrders, route: "/main/request" },
      ];

      this.loadingSummary = false
    },

    async loadPendingOrders() {
      this.pendingOrders = (await api.get('/dashboard/pending-orders')).data
    },

    async loadLowStock() {
      this.lowStock = (await api.get('/dashboard/low-stock')).data
    },

    async loadTopProducts() {
      const q = this.selectedCategory ? `?category=${this.selectedCategory}` : ""
      this.topProducts = (await api.get(`/dashboard/top-products-table${q}`)).data
    },

    async loadCategories() {
      this.categories = (await api.get('/categories')).data.map(c => c.name)
    }
  },

  mounted() {
    this.loadSummary()
    this.loadPendingOrders()
    this.loadLowStock()
    this.loadCategories()
    this.loadTopProducts()
    this.loadCharts()
  },

  beforeUnmount() {
    if (this.revenueChart) this.revenueChart.destroy()
  }
}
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
  background: #27293D;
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
  box-shadow: 0 8px 24px rgba(0,0,0,0.25);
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
  background: #27293D;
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
  max-height: 320px;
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
  background: rgba(255,255,255,0.03);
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
  background: #27293D;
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
