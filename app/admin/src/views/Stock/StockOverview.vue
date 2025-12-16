<template>
  <div class="stock-overview">

    <!-- Summary Cards -->
    <div class="summary-grid">
      <div class="summary-card">
        <span class="label">สินค้าทั้งหมด</span>
        <span class="value">128 รายการ</span>
      </div>

      <div class="summary-card">
        <span class="label">คงเหลือทั้งหมด</span>
        <span class="value">1,540 ชิ้น</span>
      </div>

      <div class="summary-card warning">
        <span class="label">ใกล้หมด</span>
        <span class="value">6 รายการ</span>
      </div>

      <div class="summary-card danger">
        <span class="label">หมดสต๊อก</span>
        <span class="value">2 รายการ</span>
      </div>
    </div>

    <!-- Stock Table -->
    <div class="table-card">
      <div class="table-header">
        <h3>รายการสต๊อก</h3>
      </div>

      <table>
        <thead>
          <tr>
            <th>รหัสสินค้า</th>
            <th>ชื่อสินค้า</th>
            <th>คงเหลือ</th>
            <th>หน่วย</th>
            <th>สถานะ</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>PRD-001</td>
            <td>ผ้าเบรกหน้า</td>
            <td>120</td>
            <td>ชิ้น</td>
            <td><span class="status ok">ปกติ</span></td>
          </tr>

          <tr>
            <td>PRD-002</td>
            <td>น้ำมันเครื่อง</td>
            <td>8</td>
            <td>ขวด</td>
            <td><span class="status warning">ใกล้หมด</span></td>
          </tr>

          <tr>
            <td>PRD-003</td>
            <td>แบตเตอรี่</td>
            <td>0</td>
            <td>ลูก</td>
            <td><span class="status danger">หมดสต๊อก</span></td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</template>


<script>
export default {

}
</script>

<style scoped>
.stock-overview {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ---------- Summary ---------- */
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
  font-size: 12px;
  color: #a5b4fc;
}

.summary-card .value {
  font-size: 22px;
  font-weight: 600;
}

.summary-card.warning {
  border-color: rgba(251, 191, 36, 0.4);
}

.summary-card.danger {
  border-color: rgba(239, 68, 68, 0.4);
}

/* ---------- Table ---------- */
.table-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 16px;
}

.table-header h3 {
  font-size: 16px;
  margin-bottom: 12px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

thead {
  background: rgba(255, 255, 255, 0.08);
}

th, td {
  padding: 10px 12px;
  text-align: left;
}

tbody tr {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

tbody tr:hover {
  background: rgba(255, 255, 255, 0.04);
}

/* ---------- Status ---------- */
.status {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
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
</style>