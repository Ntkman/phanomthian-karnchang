<template>
  <div class="request-container">
    <div class="top-status-bar">
      <span class="badge-pending">{{ orders.length }} รายการค้างพิจารณา</span>
    </div>

    <div v-if="isLoading" class="loading-status">
      <div class="spinner"></div>
      กำลังโหลดข้อมูล...
    </div>

    <div v-if="orders.length === 0 && !isLoading" class="empty-state">
      <div class="empty-icon">📂</div>
      <p>ไม่มีคำขอที่ค้างอยู่ตอนนี้</p>
    </div>

    <div class="grid-layout">
      <div v-for="order in orders" :key="order._id" class="order-card">
        <div class="card-header">
          <div class="user-info">
            <div
              class="avatar"
              :style="{
                background: getRandomColor(order.employeeId?.employeeName),
              }"
            >
              {{ getInitials(order.employeeId?.employeeName) }}
            </div>
            <div>
              <div class="employee-name">
                {{ order.employeeId?.employeeName || "ไม่ระบุชื่อ" }}
              </div>
              <div class="order-id">
                #{{ order._id.slice(-6).toUpperCase() }}
              </div>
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
            <span class="item-subtotal">{{
              formatPrice(item.price * item.quantity)
            }}</span>
          </div>
        </div>

        <div class="card-footer">
          <div class="total-section">
            <span class="total-label">ยอดรวมสุทธิ</span>
            <span class="total-amount">{{
              formatPrice(order.totalAmount)
            }}</span>
          </div>
          <div class="action-group">
            <button @click="openRejectModal(order._id)" class="btn-cancel">
              ปฏิเสธ
            </button>
            <button
              @click="updateOrderStatus(order._id, 'confirmed')"
              class="btn-approve"
            >
              อนุมัติคำสั่งซื้อ
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="rejectOrderId" class="reject-modal">
      <div class="modal-box">
        <h3>เลือกเหตุผลในการปฏิเสธ</h3>
        <div class="custom-select">
          <div class="selected-box" @click="toggleDropdown">
            {{ selectedReason || "-- กรุณาเลือกเหตุผล --" }}
          </div>

          <div v-if="isDropdownOpen" class="dropdown-list">
            <div v-for="r in rejectReasons" :key="r._id" class="dropdown-item">
              <span @click="selectReason(r.reason)">
                {{ r.reason }}
              </span>
              <button @click.stop="removeReason(r._id)">ลบ</button>
            </div>
          </div>
        </div>
        <div class="add-reason-section">
          <input
            v-model="newReason"
            type="text"
            placeholder="เพิ่มเหตุผลใหม่"
          />
          <button @click="addNewReason">เพิ่ม</button>
        </div>
        <div class="reason-list"></div>
        <textarea
          v-if="selectedReason === 'อื่น ๆ'"
          v-model="customReason"
          placeholder="กรุณาระบุเหตุผลเพิ่มเติม"
        ></textarea>

        <div class="modal-actions">
          <button @click="closeRejectModal">ยกเลิก</button>
          <button @click="confirmReject">ยืนยันปฏิเสธ</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "@/services/api";

export default {
  data() {
    return {
      orders: [],
      isLoading: false,
      isDropdownOpen: false,
      rejectReasons: [],
      newReason: "",
      rejectOrderId: null,
      selectedReason: "",
      customReason: "",
    };
  },
  methods: {
    async fetchPendingOrders() {
      this.isLoading = true;
      try {
        const response = await api.get("/orders?status=pending");
        this.orders = response.data;
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        this.isLoading = false;
      }
    },
    async updateOrderStatus(orderId, newStatus) {
      const actionText = newStatus === "confirmed" ? "อนุมัติ" : "ยกเลิก";
      if (!confirm(`คุณต้องการ ${actionText} คำสั่งซื้อนี้ใช่หรือไม่?`)) return;

      try {
        await api.put(`/orders/${orderId}`, { status: newStatus });
        this.fetchPendingOrders();
      } catch (error) {
        alert("เกิดข้อผิดพลาดในการอัปเดต");
      }
    },
    getInitials(name) {
      return name ? name.trim().charAt(0).toUpperCase() : "?";
    },
    getRandomColor(name) {
      const colors = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981"];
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
      return new Date(date).toLocaleDateString("th-TH", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    },
    openRejectModal(orderId) {
      this.rejectOrderId = orderId;
      this.selectedReason = "";
      this.customReason = "";
      this.isDropdownOpen = false;
    },

    closeRejectModal() {
      this.rejectOrderId = null;
    },

    async confirmReject() {
      if (!this.selectedReason) {
        alert("กรุณาเลือกเหตุผล");
        return;
      }

      const finalReason =
        this.selectedReason === "อื่น ๆ"
          ? this.customReason.trim()
          : this.selectedReason;

      if (!finalReason) {
        alert("กรุณาระบุเหตุผลเพิ่มเติม");
        return;
      }

      try {
        await api.put(`/orders/${this.rejectOrderId}`, {
          status: "cancelled",
          rejectReason: finalReason,
        });

        this.closeRejectModal();
        this.selectedReason = "";
        this.customReason = "";
        this.fetchPendingOrders();
      } catch (error) {
        alert("เกิดข้อผิดพลาด");
      }
    },
    async addNewReason() {
      if (!this.newReason.trim()) return;

      try {
        await api.post("/reject-reasons", {
          reason: this.newReason.trim(),
        });

        this.newReason = "";
        await this.fetchRejectReasons();
      } catch (err) {
        alert("เพิ่มเหตุผลไม่สำเร็จ");
      }
    },
    async removeReason(id) {
      if (!confirm("ต้องการลบเหตุผลนี้จริงหรือไม่?")) return;

      try {
        await api.delete(`/reject-reasons/${id}`);
        await this.fetchRejectReasons();
      } catch (err) {
        alert("ลบไม่สำเร็จ");
      }
    },
    toggleDropdown() {
      this.isDropdownOpen = !this.isDropdownOpen;
    },
    selectReason(reason) {
      this.selectedReason = reason;
      this.isDropdownOpen = false;
    },
    async fetchRejectReasons() {
      try {
        const res = await api.get("/reject-reasons");
        this.rejectReasons = res.data;
      } catch (err) {
        console.error("โหลดเหตุผลไม่สำเร็จ", err);
      }
    },
  },
  mounted() {
    this.fetchPendingOrders();
    this.fetchRejectReasons();
  },
};
</script>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600&display=swap");

.request-container {
  font-family: "Sarabun", sans-serif;
  width: 100%;
  padding: 10px 30px 30px 30px; /* ลด Padding บนลงเพื่อให้ชิดขอบ */
  box-sizing: border-box;
  color: #e2e8f0;
  position: relative; /* เพื่อให้ Badge อ้างอิงตำแหน่งได้ */
}

.top-status-bar {
  display: flex;
  justify-content: flex-end; /* ดัน Badge ไปทางขวา */
  margin-bottom: 20px; /* ระยะห่างก่อนถึงรายการ Card */
  width: 100%;
}
/* Header Section */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center; /* เปลี่ยนจาก flex-end เป็น center */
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
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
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

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-state {
  background: rgba(30, 41, 59, 0.5); /* ทำเป็นพื้นโปร่งแสง */
  border: 2px dashed #334155;
  padding: 100px 60px; /* เพิ่ม padding ให้สูงขึ้น */
  text-align: center;
  border-radius: 20px;
  color: #64748b;
  width: 100%; /* ขยายเต็มความกว้าง */
  margin-top: 20px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

/* ===== Reject Modal Overlay ===== */
.reject-modal {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  animation: fadeIn 0.2s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* ===== Modal Box ===== */
.modal-box {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
  padding: 30px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
  animation: slideUp 0.25s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-box h3 {
  margin-bottom: 20px;
  color: #f1f5f9;
}

/* ===== Select + Textarea ===== */
.modal-box select,
.modal-box textarea {
  width: 100%;
  padding: 10px;
  margin-bottom: 15px;
  border-radius: 8px;
  border: 1px solid #334155;
  background: #0f172a;
  color: #e2e8f0;
  font-family: inherit;
}

.modal-box textarea {
  min-height: 80px;
  resize: none;
}

/* ===== Modal Buttons ===== */
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.modal-actions button {
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 600;
}

.modal-actions button:first-child {
  background: #334155;
  color: #cbd5e1;
}

.modal-actions button:last-child {
  background: #ef4444;
  color: white;
}

.add-reason-section {
  display: flex;
  gap: 8px;
  margin-bottom: 15px;
}

.add-reason-section input {
  flex: 1;
  padding: 8px;
  border-radius: 6px;
  border: 1px solid #334155;
  background: #0f172a;
  color: #e2e8f0;
}

.add-reason-section button {
  background: #3b82f6;
  color: white;
  padding: 8px 12px;
  border-radius: 6px;
}

.reason-list {
  max-height: 120px;
  overflow-y: auto;
  margin-bottom: 10px;
}

.reason-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #0f172a;
  padding: 6px 10px;
  border-radius: 6px;
  margin-bottom: 6px;
  font-size: 13px;
}

.reason-item button {
  background: #ef4444;
  color: white;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 12px;
}

.custom-select {
  position: relative;
  margin-bottom: 15px;
}

.selected-box {
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #334155;
  background: #0f172a;
  cursor: pointer;
}

.dropdown-list {
  position: absolute;
  width: 100%;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  margin-top: 5px;
  max-height: 150px;
  overflow-y: auto;
  z-index: 10;
}

.dropdown-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 10px;
  cursor: pointer;
}

.dropdown-item:hover {
  background: #334155;
}

.dropdown-item button {
  background: #ef4444;
  color: white;
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 11px;
}
</style>