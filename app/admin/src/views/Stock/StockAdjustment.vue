<template>
  <div class="stock-adjustment">

    <!-- Adjustment Form -->
    <div class="form-card">
      <h3>ข้อมูลการปรับสต๊อก</h3>

      <div class="form-grid">
        <div class="form-group">
          <label>สินค้า</label>
          <select>
            <option>ผ้าเบรกหน้า</option>
            <option>น้ำมันเครื่อง</option>
            <option>แบตเตอรี่</option>
          </select>
        </div>

        <div class="form-group">
          <label>จำนวนในระบบ</label>
          <input type="number" value="50" disabled />
        </div>

        <div class="form-group">
          <label>จำนวนจริง</label>
          <input type="number" placeholder="เช่น 48" />
        </div>

        <div class="form-group">
          <label>ผลต่าง (ตัวอย่าง)</label>
          <input type="number" value="-2" disabled />
        </div>

        <div class="form-group">
          <label>เหตุผลในการปรับ</label>
          <select>
            <option>ตรวจนับสต๊อก</option>
            <option>สินค้าชำรุด</option>
            <option>สูญหาย</option>
            <option>แก้ไขข้อมูลผิดพลาด</option>
          </select>
        </div>

        <div class="form-group full">
          <label>หมายเหตุ</label>
          <textarea
            rows="3"
            placeholder="เช่น ตรวจนับประจำเดือน พบสินค้าขาด 2 ชิ้น"
          ></textarea>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn-secondary">ยกเลิก</button>
        <button class="btn-warning">บันทึกการปรับสต๊อก</button>
      </div>
    </div>

    <!-- History Table -->
    <div class="table-card">
      <h3>ประวัติการปรับสต๊อก (ตัวอย่าง)</h3>

      <table>
        <thead>
          <tr>
            <th>สินค้า</th>
            <th>เดิม</th>
            <th>ใหม่</th>
            <th>ผลต่าง</th>
            <th>เหตุผล</th>
            <th>วันที่</th>
            <th>ผู้ปรับ</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ผ้าเบรกหน้า</td>
            <td>50</td>
            <td>48</td>
            <td class="negative">-2</td>
            <td>ตรวจนับสต๊อก</td>
            <td>2025-01-12</td>
            <td>Admin</td>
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
.stock-adjustment {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ---------- Form Card ---------- */
.form-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.form-card h3 {
  margin-bottom: 16px;
  font-size: 16px;
}

/* ---------- Form ---------- */
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group.full {
  grid-column: span 2;
}

label {
  font-size: 12px;
  color: #c7d2fe;
}

input,
select,
textarea {
  background: rgba(255, 255, 255, 0.08);
  border: none;
  border-radius: 8px;
  padding: 8px 10px;
  color: #fff;
  font-size: 13px;
  outline: none;
}

input:disabled {
  opacity: 0.6;
}

textarea {
  resize: none;
}

/* ---------- Actions ---------- */
.form-actions {
  margin-top: 18px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.12);
  color: #e5e7ff;
  border: none;
  padding: 8px 16px;
  border-radius: 10px;
  cursor: pointer;
}

.btn-warning {
  background: linear-gradient(180deg, #f59e0b, #d97706);
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 10px;
  cursor: pointer;
}

/* ---------- Table ---------- */
.table-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 16px;
}

.table-card h3 {
  font-size: 15px;
  margin-bottom: 12px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

th, td {
  padding: 10px;
  text-align: left;
}

thead {
  background: rgba(255, 255, 255, 0.08);
}

tbody tr {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

tbody tr:hover {
  background: rgba(255, 255, 255, 0.04);
}

.negative {
  color: #fca5a5;
  font-weight: 600;
}
</style>