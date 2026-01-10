<template>
  <div class="request-page">
    <h2>คำขอสั่งซื้อสินค้า (Pending Requests)</h2>
    
    <div v-if="orders.length === 0" class="no-requests">
      ไม่มีคำขอที่ค้างอยู่
    </div>

    <div v-for="order in orders" :key="order._id" class="order-request-card">
      <div class="order-header">
        <span class="order-id">ID: {{ order._id }}</span>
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

<style>

</style>