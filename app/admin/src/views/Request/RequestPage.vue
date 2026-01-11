<template>
  <div class="request-page">
    <h2>คำขอสั่งซื้อสินค้า (Pending Requests)</h2>
    
    <div v-if="orders.length === 0" class="no-requests">
      ไม่มีคำขอที่ค้างอยู่
    </div>

    <div v-for="order in orders" :key="order._id" class="order-request-card">
      <div class="order-header">
        <div>
          <span class="order-id">ID: {{ order._id }}</span>
          <div class="employee-name">
            👤 ผู้ส่งคำขอ: <strong>{{ order.employeeId?.employeeName || 'ไม่ระบุชื่อ' }}</strong>
          </div>
        </div>
        <span class="order-date">{{ formatDate(order.createdAt) }}</span>
      </div>

      <div class="order-items">
        <div v-for="item in order.items" :key="item._id" class="item-row">
          <span>{{ item.productName }} x {{ item.quantity }}</span>
          <span>{{ formatPrice(item.price * item.quantity) }}</span>
        </div>
      </div>

      <div class="order-footer">
        <div class="total-price">ราคารวม: {{ formatPrice(order.totalAmount) }}</div>
        <div class="action-buttons">
          <button @click="updateOrderStatus(order._id, 'confirmed')" class="btn-confirm">
            ✅ ยืนยันคำสั่งซื้อ
          </button>
          <button @click="updateOrderStatus(order._id, 'cancelled')" class="btn-reject">
            ❌ ยกเลิก
          </button>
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
      const response = await axios.get(`${SERVER_BASE_URL}/api/orders?status=pending`);
      this.orders = response.data;
    },
    async updateOrderStatus(orderId, newStatus) {
      if (!confirm(`คุณต้องการ ${newStatus === 'confirmed' ? 'ยืนยัน' : 'ยกเลิก'} คำสั่งซื้อนี้ใช่หรือไม่?`)) return;

      try {
        await axios.put(`${SERVER_BASE_URL}/api/orders/${orderId}`, {
          status: newStatus
        });
        alert("อัปเดตสถานะเรียบร้อยแล้ว");
        this.fetchPendingOrders(); // โหลดรายการใหม่
      } catch (error) {
        alert("เกิดข้อผิดพลาดในการอัปเดต");
      }
    },
    formatPrice(val) {if (val === undefined || val === null) return "฿0";
  return val.toLocaleString("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 0,
  });},
    formatDate(date) {
      return new Date(date).toLocaleString('th-TH');
    }
  },
  mounted() {
    this.fetchPendingOrders();
  }
}
</script>

<style scoped>
.order-request-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.order-header {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
  margin-bottom: 10px;
}

.employee-name {
  color: #2c3e50;
  font-size: 0.95rem;
  margin-top: 5px;
}

.item-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  padding: 4px 0;
}

.total-price {
  font-weight: bold;
  font-size: 1.1rem;
  color: #e67e22;
  text-align: right;
  margin: 10px 0;
}

.action-buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.btn-confirm {
  background-color: #2ecc71;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 5px;
  cursor: pointer;
}

.btn-reject {
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 5px;
  cursor: pointer;
}
</style>