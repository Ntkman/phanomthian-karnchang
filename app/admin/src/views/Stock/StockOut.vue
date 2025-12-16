<template>
  <div class="stock-out">

    <!-- Form -->
    <div class="form-card">
      <h3>ข้อมูลการเบิกสินค้า</h3>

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
          <label>จำนวนที่เบิก</label>
          <input type="number" placeholder="เช่น 2" />
        </div>

        <div class="form-group">
          <label>คงเหลือ (ตัวอย่าง)</label>
          <input type="number" value="48" disabled />
        </div>

        <div class="form-group">
          <label>วันที่เบิก</label>
          <input type="date" />
        </div>

        <div class="form-group">
          <label>ประเภทการเบิก</label>
          <select>
            <option>ใช้งานซ่อม</option>
            <option>ขายหน้าร้าน</option>
            <option>เบิกภายใน</option>
          </select>
        </div>

        <div class="form-group full">
          <label>หมายเหตุ</label>
          <textarea
            rows="3"
            placeholder="เช่น งานซ่อมรถทะเบียน กข-1234 / ใบงานเลขที่..."
          ></textarea>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn-secondary">ยกเลิก</button>
        <button class="btn-danger">บันทึกเบิกสินค้า</button>
      </div>
    </div>

    <!-- Preview Table -->
    <div class="table-card">
      <h3>รายการเบิกสินค้า (ตัวอย่าง)</h3>

      <table>
        <thead>
          <tr>
            <th>สินค้า</th>
            <th>จำนวน</th>
            <th>คงเหลือ</th>
            <th>ประเภท</th>
            <th>วันที่</th>
            <th>หมายเหตุ</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ผ้าเบรกหน้า</td>
            <td class="danger">-2</td>
            <td>48</td>
            <td>ใช้งานซ่อม</td>
            <td>2025-01-10</td>
            <td>ซ่อมรถ กข-1234</td>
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
.stock-out {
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

.btn-danger {
  background: linear-gradient(180deg, #ef4444, #dc2626);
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

.danger {
  color: #fca5a5;
  font-weight: 600;
}
</style>