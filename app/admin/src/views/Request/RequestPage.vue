<template>
    <div class="request-container">
    <div class="top-status-bar">
      <span class="badge-pending">{{ orders.length }} รายการค้างพิจารณา</span>
    </div>
    
    <div v-if="isLoading" class="loading-status">
      <div class="spinner"></div> กำลังโหลดข้อมูล...
    </div>

    <div v-if="orders.length === 0 && !isLoading" class="empty-state">
      <div class="empty-icon">📂</div>
      <p>ไม่มีคำขอที่ค้างอยู่ตอนนี้</p>
    </div>

    <div class="grid-layout">
      <div v-for="order in orders" :key="order._id" class="order-card">
        <div class="card-header">
          <div class="user-info">
            <div class="avatar" :style="{ background: getRandomColor(order.employeeId?.employeeName) }">
              {{ getInitials(order.employeeId?.employeeName) }}
            </div>
            <div>
              <div class="employee-name">{{ order.employeeId?.employeeName || 'ไม่ระบุชื่อ' }}</div>
              <div class="order-id">#{{ order._id.slice(-6).toUpperCase() }}</div>
            </div>
          </div>
          <div class="order-date">{{ formatDate(order.createdAt) }}</div>
        </div>

        <div class="order-body">
          <div v-for="item in order.items" :key="item._id" class="item-line">
            <div class="item-details">
              <span class="item-name">{{ item.productName }}</span>
              <span class="qty">x{{ item.quantity }}</span>
            </div>
            <span class="item-subtotal">{{ formatPrice(item.price * item.quantity) }}</span>
          </div>
        </div>

        <div class="card-footer">
          <div class="total-section">
            <span class="total-label">ยอดรวมสุทธิ</span>
            <span class="total-amount">{{ formatPrice(order.totalAmount) }}</span>
          </div>
          <div class="action-group">
            <button @click="updateOrderStatus(order._id, 'cancelled')" class="btn-cancel">
              ปฏิเสธ
            </button>
            <button @click="updateOrderStatus(order._id, 'confirmed')" class="btn-approve">
              อนุมัติคำสั่งซื้อ
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
const SERVER_BASE_URL = "http://localhost:5000";

export default {
  data() {
    return {
      orders: [],
      isLoading: false
    };
  },
  methods: {
    async fetchPendingOrders() {
      this.isLoading = true;
      try {
        const response = await axios.get(`${SERVER_BASE_URL}/api/orders?status=pending`);
        this.orders = response.data;
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        this.isLoading = false;
      }
    },
    async updateOrderStatus(orderId, newStatus) {
      const actionText = newStatus === 'confirmed' ? 'อนุมัติ' : 'ยกเลิก';
      if (!confirm(`คุณต้องการ ${actionText} คำสั่งซื้อนี้ใช่หรือไม่?`)) return;

      try {
        await axios.put(`${SERVER_BASE_URL}/api/orders/${orderId}`, { status: newStatus });
        this.fetchPendingOrders();
      } catch (error) {
        alert("เกิดข้อผิดพลาดในการอัปเดต");
      }
    },
    getInitials(name) {
      return name ? name.trim().charAt(0).toUpperCase() : '?';
    },
    getRandomColor(name) {
      const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];
      const index = name ? name.length % colors.length : 0;
      return colors[index];
    },
    formatPrice(val) {
      if (!val) return "฿0";
      return val.toLocaleString("th-TH", {
        style: "currency",
        currency: "THB",
        minimumFractionDigits: 0,
      });
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString('th-TH', {
        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
      });
    }
  },
  mounted() {
    this.fetchPendingOrders();
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600&display=swap');

.request-container {
  font-family: 'Sarabun', sans-serif;
  width: 100%;
  padding: 10px 30px 30px 30px; /* ลด Padding บนลงเพื่อให้ชิดขอบ */
  box-sizing: border-box;
  color: #e2e8f0;
  position: relative; /* เพื่อให้ Badge อ้างอิงตำแหน่งได้ */
}

.top-status-bar {
  display: flex;
  justify-content: flex-end; /* ดัน Badge ไปทางขวา */
  margin-bottom: 20px;       /* ระยะห่างก่อนถึงรายการ Card */
  width: 100%;
}
/* Header Section */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;      /* เปลี่ยนจาก flex-end เป็น center */
  margin-bottom: 2rem;
  border-left: 5px solid #3b82f6;
  padding: 10px 0 10px 20px;
  width: 100%;
}

.header-section h2 {
  font-size: 1.8rem;
  margin: 0;
  color: #fff;
}

.subtitle {
  color: #94a3b8;
  margin: 5px 0 0 0;
}

.badge-pending {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
  padding: 6px 16px;
  border-radius: 50px;
  font-size: 0.85rem;
  font-weight: 600;
  border: 1px solid rgba(239, 68, 68, 0.3);
  /* ถ้าอยากให้ลอยชิดขอบบนจริงๆ สามารถเพิ่ม margin-top ติดลบได้ครับ */
}

/* Grid Layout */
.grid-layout {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 25px;
  width: 100%;
}

/* Order Card - ปรับเป็นโปร่งแสง (Glassmorphism) */
.order-card {
  background: #1e293b; /* สีเทาเข้มเข้ากับพื้นหลัง Dashboard */
  border-radius: 16px;
  border: 1px solid #334155;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);
}

.order-card:hover {
  transform: translateY(-8px);
  border-color: #3b82f6;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.4);
}

/* Card Header */
.card-header {
  padding: 20px;
  display: flex;
  justify-content: space-between;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 16px 16px 0 0;
}

.avatar {
  width: 45px;
  height: 45px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: white;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
}

.employee-name {
  font-weight: 600;
  color: #f1f5f9;
}

.order-id {
  font-size: 0.8rem;
  color: #64748b;
  font-family: monospace;
}

.order-date {
  font-size: 0.8rem;
  color: #94a3b8;
}

/* Card Body */
.order-body {
  padding: 20px;
  max-height: 200px;
  overflow-y: auto;
}

.item-line {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #334155;
}

.item-line:last-child {
  border-bottom: none;
}

.item-name {
  color: #cbd5e1;
}

.qty {
  background: #334155;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 0.8rem;
  margin-left: 10px;
}

/* Card Footer */
.card-footer {
  padding: 20px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 0 0 16px 16px;
}

.total-section {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
}

.total-label {
  color: #94a3b8;
}

.total-amount {
  font-size: 1.4rem;
  font-weight: 700;
  color: #60a5fa;
}

/* Buttons */
.action-group {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 12px;
}

button {
  padding: 12px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-approve {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
}

.btn-approve:hover {
  filter: brightness(1.1);
  box-shadow: 0 0 15px rgba(59, 130, 246, 0.4);
}

.btn-cancel {
  background: #334155;
  color: #ef4444;
}

.btn-cancel:hover {
  background: #475569;
}

/* Loading & Empty State */
.loading-status {
  text-align: center;
  padding: 50px;
  color: #3b82f6;
  font-weight: 600;
}

.spinner {
  width: 30px;
  height: 30px;
  border: 3px solid rgba(59, 130, 246, 0.3);
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  display: inline-block;
  margin-right: 10px;
  vertical-align: middle;
}

@keyframes spin { to { transform: rotate(360deg); } }

.empty-state {
  background: rgba(30, 41, 59, 0.5); /* ทำเป็นพื้นโปร่งแสง */
  border: 2px dashed #334155;
  padding: 100px 60px;               /* เพิ่ม padding ให้สูงขึ้น */
  text-align: center;
  border-radius: 20px;
  color: #64748b;
  width: 100%;                       /* ขยายเต็มความกว้าง */
  margin-top: 20px;
}

.empty-icon { font-size: 4rem; margin-bottom: 1rem; opacity: 0.5; }
</style>