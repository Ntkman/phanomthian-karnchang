<template>
  <div class="stock-history">
    <div class="summary-grid">
      <div class="summary-card">
        <span class="label">รายการทั้งหมด</span>
        <span class="value">{{ orders.length }} ออเดอร์</span>
      </div>
      <div class="summary-card ok">
        <span class="label">ยืนยันแล้ว</span>
        <span class="value">{{ summary.confirmed }} รายการ</span>
      </div>
      <div class="summary-card danger">
        <span class="label">ยกเลิกแล้ว</span>
        <span class="value">{{ summary.cancelled }} รายการ</span>
      </div>
      <div class="summary-card warning">
        <span class="label">รอดำเนินการ</span>
        <span class="value">{{ summary.pending }} รายการ</span>
      </div>
    </div>

    <div class="filter-card">
      <div class="filters">
        <select v-model="filters.status">
          <option value="">สถานะทั้งหมด</option>
          <option value="confirmed">ยืนยันแล้ว</option>
          <option value="cancelled">ยกเลิกแล้ว</option>
          <option value="pending">รอดำเนินการ</option>
        </select>

        <input type="date" v-model="filters.startDate" />
        <input type="date" v-model="filters.endDate" />

        <button class="btn-filter" @click="resetFilters">ล้างตัวกรอง</button>
      </div>
    </div>

    <div class="table-card">
      <table v-if="!loading && filteredOrders.length > 0">
        <thead>
          <tr>
            <th>วันที่</th>
            <th>รายการสินค้า</th>
            <th>จำนวนรวม</th>
            <th>ราคารวม</th>
            <th>สถานะ</th>
            <th>เหตุผลที่ยกเลิก</th>
            <th>ผู้ดำเนินการ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in filteredOrders" :key="order._id">
            <td class="small-text">{{ formatDate(order.createdAt) }}</td>

            <td class="product-name-cell">
              <div
                v-for="(item, idx) in order.items"
                :key="idx"
                class="product-item"
              >
                • {{ item.productName }} (x{{ item.quantity }})
              </div>
            </td>
            <td>{{ getTotalItems(order.items) }} ชิ้น</td>
            <td class="amount">{{ order.totalAmount.toLocaleString() }} ฿</td>
            <td>
              <span :class="['status', getStatusClass(order.status)]">
                {{ translateStatus(order.status) }}
              </span>
            </td>
            <td>
              <span
                v-if="order.status === 'cancelled' && order.rejectReason"
                class="cancel-reason"
              >
                {{ order.rejectReason }}
              </span>
              <span v-else>-</span>
            </td>
            <td class="small-text">
              {{ order.employeeId?.employeeName || "-" }}
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else-if="loading" class="info-state">กำลังดึงข้อมูลประวัติ...</div>
      <div v-else class="info-state">ไม่พบข้อมูลที่ตรงกับเงื่อนไข</div>
    </div>
  </div>
</template>

<script>
import api from "@/services/api";

export default {
  data() {
    return {
      orders: [],
      loading: true,
      filters: {
        status: "",
        startDate: "",
        endDate: "",
      },
    };
  },
  computed: {
    // กรองข้อมูลจาก Array orders โดยตรง (ไม่ต้องยิง API ใหม่ทุกครั้ง)
    filteredOrders() {
      return this.orders.filter((order) => {
        // กรองตามสถานะ
        const matchesStatus =
          this.filters.status === "" || order.status === this.filters.status;

        // กรองตามวันที่
        const orderDate = new Date(order.createdAt).setHours(0, 0, 0, 0);
        const start = this.filters.startDate
          ? new Date(this.filters.startDate).setHours(0, 0, 0, 0)
          : null;
        const end = this.filters.endDate
          ? new Date(this.filters.endDate).setHours(0, 0, 0, 0)
          : null;

        const matchesDate =
          (!start || orderDate >= start) && (!end || orderDate <= end);

        return matchesStatus && matchesDate;
      });
    },

    // สรุปยอดด้านบน
    summary() {
      return {
        pending: this.orders.filter((o) => o.status === "pending").length,
        confirmed: this.orders.filter((o) => o.status === "confirmed").length,
        cancelled: this.orders.filter((o) => o.status === "cancelled").length,
      };
    },
  },
  mounted() {
    this.fetchOrders();
  },
  methods: {
    getStatusClass(status) {
      if (status === "confirmed") return "ok"; // สีเขียว
      if (status === "cancelled") return "danger"; // สีแดง
      return "warning"; // สีส้ม (pending)
    },
    async fetchOrders() {
      try {
        this.loading = true;
        // ดึงข้อมูลทั้งหมดมาครั้งเดียว
        const res = await api.get("/orders");
        this.orders = res.data;
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        this.loading = false;
      }
    },
    resetFilters() {
      this.filters = { status: "", startDate: "", endDate: "" };
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString("th-TH", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    },
    getTotalItems(items) {
      return items.reduce((sum, item) => sum + item.quantity, 0);
    },
    translateStatus(s) {
      const map = {
        confirmed: "ยืนยันแล้ว",
        cancelled: "ยกเลิกแล้ว",
        pending: "รอดำเนินการ"
      };
      return map[s] || "-";
    },
  },
};
</script>

<style scoped>
/* ---------- Overall Layout ---------- */
.stock-history {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ---------- Summary Cards (เหมือน Overview) ---------- */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.summary-card {
  background: rgba(255, 255, 255, 0.06);
  border-radius: 14px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.summary-card .label {
  font-size: 11px;
  color: #a5b4fc;
}

.summary-card .value {
  font-size: 20px;
  font-weight: 600;
  color: white;
}

/* ---------- Filters (เหมือน Overview) ---------- */
.filter-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  margin-bottom: 0px;
}

.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

select,
input[type="date"] {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 8px 12px;
  color: #ffffff;
  font-size: 13px;
  outline: none;
  min-width: 150px;
}

select option {
  background: #1f2937;
  color: #e5e7eb;
}

input[type="date"] {
  color-scheme: dark;
}

.btn-filter {
  background: linear-gradient(90deg, #3b82f6, #06b6d4);
  border: none;
  border-radius: 999px;
  padding: 8px 18px;
  font-size: 13px;
  color: #ffffff;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-filter:hover {
  opacity: 0.9;
}

/* ---------- Table (เหมือน Overview) ---------- */
.table-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 16px;
}

.table-header h3 {
  font-size: 15px;
  margin-bottom: 15px;
  color: white;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

th,
td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  color: white;
}

/* Name Ellipsis แบบหน้า Overview */
.product-name-cell {
  max-width: 250px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-item {
  font-size: 11px;
  color: #ccc;
}

.small-text {
  font-size: 11px;
  color: #a5b4fc;
}

.amount {
  font-weight: 600;
  color: #3b82f6;
}

/* ---------- Status Badges (เหมือน Overview) ---------- */
.status {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
}

.status.ok {
  background: rgba(34, 197, 94, 0.2);
  color: #4ade80;
}

.status.warning {
  background: rgba(251, 191, 36, 0.25);
  color: #facc15;
}

.status.danger {
  background: rgba(239, 68, 68, 0.25);
  color: #f87171;
}

.info-state {
  padding: 40px;
  text-align: center;
  color: #6b7280;
}

.cancel-reason {
  color: #ffffff;
  font-size: 11px;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>