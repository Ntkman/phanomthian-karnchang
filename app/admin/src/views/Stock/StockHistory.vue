<template>
  <div class="stock-history">

    <!-- Filters -->
    <div class="filter-card">
      <div class="filters">
        <select>
          <option>ทั้งหมด</option>
          <option>รับเข้า</option>
          <option>เบิกออก</option>
          <option>ปรับสต๊อก</option>
        </select>

        <select>
          <option>สินค้าทั้งหมด</option>
          <option>ผ้าเบรกหน้า</option>
          <option>น้ำมันเครื่อง</option>
          <option>แบตเตอรี่</option>
        </select>

        <input type="date" />
        <input type="date" />

        <button class="btn-filter">ค้นหา</button>
      </div>
    </div>

    <!-- Table -->
    <div class="table-card">
      <table>
        <thead>
          <tr>
            <th>วันที่</th>
            <th>ประเภท</th>
            <th>สินค้า</th>
            <th>ก่อนหน้า</th>
            <th>เปลี่ยนแปลง</th>
            <th>คงเหลือ</th>
            <th>ผู้ดำเนินการ</th>
            <th>หมายเหตุ</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>2025-01-15</td>
            <td><span class="badge in">IN</span></td>
            <td>ผ้าเบรกหน้า</td>
            <td>40</td>
            <td class="positive">+10</td>
            <td>50</td>
            <td>Admin</td>
            <td>รับของจาก Supplier</td>
          </tr>

          <tr>
            <td>2025-01-16</td>
            <td><span class="badge out">OUT</span></td>
            <td>ผ้าเบรกหน้า</td>
            <td>50</td>
            <td class="negative">-3</td>
            <td>47</td>
            <td>Employee</td>
            <td>ซ่อมรถลูกค้า</td>
          </tr>

          <tr>
            <td>2025-01-17</td>
            <td><span class="badge adjust">ADJUST</span></td>
            <td>ผ้าเบรกหน้า</td>
            <td>47</td>
            <td class="negative">-2</td>
            <td>45</td>
            <td>Owner</td>
            <td>ตรวจนับสต๊อก</td>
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
.stock-history {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

/* ---------- Filters ---------- */
.filter-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

select,
input[type="date"] {
  background: rgba(255, 255, 255, 0.08);
  border: none;
  border-radius: 8px;
  padding: 8px 10px;
  color: #ffffff;
  font-size: 13px;
  outline: none;
}

.btn-filter {
  background: linear-gradient(90deg, #3b82f6, #06b6d4);
  border: none;
  border-radius: 999px;
  padding: 8px 18px;
  font-size: 13px;
  color: #ffffff;
  cursor: pointer;
}

/* ---------- Table ---------- */
.table-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 16px;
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

/* ---------- Badges ---------- */
.badge {
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}

.badge.in {
  background: rgba(34, 197, 94, 0.2);
  color: #4ade80;
}

.badge.out {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

.badge.adjust {
  background: rgba(245, 158, 11, 0.2);
  color: #fbbf24;
}

/* ---------- Numbers ---------- */
.positive {
  color: #4ade80;
  font-weight: 600;
}

.negative {
  color: #fca5a5;
  font-weight: 600;
}
</style>