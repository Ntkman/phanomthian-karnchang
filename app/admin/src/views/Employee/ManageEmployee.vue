<template>
  <div class="employee-page">
    <!-- Top bar actions -->
    <div class="page-actions">
      <router-link :to="{ name: 'CreateEmployee' }" class="btn-primary">
        เพิ่มพนักงานใหม่
      </router-link>

      <div class="right-actions">
        <button class="btn-ghost" @click="showFilter = !showFilter">
          ตัวกรอง ▾
        </button>
        <button class="btn-outline" @click="exportCSV">ส่งออกไฟล์ CSV</button>
      </div>
    </div>
    <div v-if="showFilter" class="filter-panel">
      <div class="filter-item">
        <label>แผนก</label>
        <select v-model="filters.division" class="filter-select">
          <option value="">แผนกทั้งหมด</option>
          <option v-for="d in divisionOptions" :key="d" :value="d">
            {{ d }}
          </option>
        </select>
      </div>

      <div class="filter-item">
        <label>ตำแหน่ง</label>
        <select v-model="filters.position" class="filter-select">
          <option value="">ตำแหน่งทั้งหมด</option>
          <option v-for="p in positionOptions" :key="p" :value="p">
            {{ p }}
          </option>
        </select>
      </div>

      <div class="filter-item">
        <label>สถานะ</label>
        <select v-model="filters.status" class="filter-select">
          <option value="">ทุกสถานะ</option>
          <option value="active">ทำงานอยู่</option>
          <option value="inactive">ไม่ได้ทำงาน</option>
        </select>
      </div>
    </div>

    <!-- Table card -->
    <div class="table-card">
      <!-- table header: search -->
      <div class="table-header">
        <div class="table-title">
          รายชื่อพนักงาน
          <span class="count-pill">{{ filteredEmployees.length }} คน</span>
        </div>

        <div class="search-wrapper">
          <input
            v-model="search"
            type="text"
            class="search-input"
            placeholder="ค้นหาชื่อพนักงาน..."
          />
        </div>
      </div>

      <!-- table -->
      <div class="table-wrapper">
        <table class="employee-table">
          <thead>
            <tr>
              <th class="col-check">
                <input
                  type="checkbox"
                  :checked="isAllSelected"
                  @change="toggleSelectAll"
                />
              </th>
              <th>รหัสพนักงาน</th>
              <th>ชื่อพนักงาน</th>
              <th>แผนก</th>
              <th>ตำแหน่ง</th>
              <th>สถานะ</th>
              <th>วันเริ่มงาน</th>
              <th class="col-actions"></th>
            </tr>
          </thead>
          <tbody>
            <!-- ใช้ paginatedEmployees แทน filteredEmployees -->
            <tr v-for="emp in paginatedEmployees" :key="emp.employeeCode">
              <td class="col-check">
                <input
                  type="checkbox"
                  :value="emp.employeeCode"
                  v-model="selectedEmployees"
                />
              </td>

              <td class="mono">#{{ emp.employeeCode }}</td>

              <td class="col-name">
                <div class="user-cell">
                  <div
                    class="avatar"
                    :style="{ backgroundImage: 'url(' + emp.avatar + ')' }"
                  ></div>
                  <div class="user-meta">
                    <div class="name">{{ emp.name }}</div>
                    <div class="email">{{ emp.email }}</div>
                  </div>
                </div>
              </td>

              <td>{{ emp.division }}</td>
              <td>{{ emp.position }}</td>

              <td>
                <span
                  class="status-pill"
                  :class="'status-' + emp.status"
                  @click="toggleStatus(emp)"
                  style="cursor: pointer"
                >
                  <span class="dot"></span>
                  {{ formatStatus(emp.status) }}
                </span>
              </td>

              <td class="mono">{{ emp.startDate }}</td>

              <td class="col-actions">
                <router-link
                  :to="{
                    name: 'ViewEmployee',
                    params: { employeeCode: emp.employeeCode },
                  }"
                  class="link-btn"
                >
                  ดูข้อมูล
                </router-link>

                <router-link
                  :to="{
                    name: 'EditEmployee',
                    params: { employeeCode: emp.employeeCode },
                  }"
                  class="link-btn"
                >
                  แก้ไข
                </router-link>
              </td>
            </tr>

            <tr v-if="!filteredEmployees.length">
              <td colspan="8" class="empty-row">ไม่พบพนักงาน.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- pagination bar -->
      <div class="pagination-bar" v-if="filteredEmployees.length">
        <div class="pagination-info">
          แสดงรายการที่ {{ startEntry }} ถึง {{ endEntry }} จากทั้งหมด
          {{ filteredEmployees.length }} รายการ
        </div>
        <div class="pagination-buttons">
          <button
            class="page-btn circle"
            @click="prevPage"
            :disabled="page === 1"
          >
            ‹
          </button>

          <button
            v-for="p in totalPages"
            :key="p"
            class="page-btn circle"
            :class="{ active: p === page }"
            @click="goToPage(p)"
          >
            {{ p }}
          </button>

          <button
            class="page-btn circle"
            @click="nextPage"
            :disabled="page === totalPages"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api, { BASE_URL } from "@/services/api";
import Swal from "sweetalert2";

export default {
  name: "ManageEmployee",
  data() {
    return {
      search: "",
      page: 1,
      perPage: 8,
      employees: [],
      selectedEmployees: [],
      loading: false,
      filters: {
        division: "",
        position: "",
        status: "",
      },
      showFilter: false,
    };
  },
  computed: {
    filteredEmployees() {
      const q = this.search.toLowerCase();

      return this.employees.filter((emp) => {
        const matchSearch =
          emp.name.toLowerCase().includes(q) ||
          emp.email.toLowerCase().includes(q) ||
          emp.division.toLowerCase().includes(q) ||
          emp.position.toLowerCase().includes(q);

        const matchDivision =
          !this.filters.division || emp.division === this.filters.division;
        const matchPosition =
          !this.filters.position || emp.position === this.filters.position;
        const matchStatus =
          !this.filters.status || emp.status === this.filters.status;

        return matchSearch && matchDivision && matchPosition && matchStatus;
      });
    },
    paginatedEmployees() {
      const start = (this.page - 1) * this.perPage;
      return this.filteredEmployees.slice(start, start + this.perPage);
    },
    totalPages() {
      return Math.max(
        1,
        Math.ceil(this.filteredEmployees.length / this.perPage)
      );
    },
    startEntry() {
      if (!this.filteredEmployees.length) return 0;
      return (this.page - 1) * this.perPage + 1;
    },
    endEntry() {
      return Math.min(this.page * this.perPage, this.filteredEmployees.length);
    },
    divisionOptions() {
      return [...new Set(this.employees.map((e) => e.division))];
    },
    positionOptions() {
      return [...new Set(this.employees.map((e) => e.position))];
    },
    isAllSelected() {
      if (!this.paginatedEmployees.length) return false;
      return this.paginatedEmployees.every((emp) =>
        this.selectedEmployees.includes(emp.employeeCode)
      );
    },
  },
  watch: {
    search() {
      this.page = 1;
    },
  },
  methods: {
    formatStatus(status) {
      switch (status) {
        case "active":
          return "ทำงานอยู่";
        case "inactive":
          return "ไม่ได้ทำงาน";
        default:
          return status;
      }
    },

    goToPage(p) {
      if (p >= 1 && p <= this.totalPages) this.page = p;
    },
    nextPage() {
      if (this.page < this.totalPages) this.page++;
    },
    prevPage() {
      if (this.page > 1) this.page--;
    },

    // ================= FETCH =================
    async fetchEmployees() {
      try {
        this.loading = true;

        const res = await api.get("/employees");
        const data = res.data;

        this.employees = (data.employees || []).map((emp) => ({
          employeeCode: emp.employeeCode,
          name: emp.name,
          email: emp.email,
          division: emp.division?.name || "ไม่ระบุ",
          position: emp.position?.name || "ไม่ระบุ",
          status: emp.status || "active",
          avatar: emp.avatar
            ? `${BASE_URL}${emp.avatar.replace(/\\/g, "/")}`
            : "https://i.pravatar.cc/80?u=" + emp.email,
          startDate: emp.startDate
            ? new Date(emp.startDate).toLocaleDateString("th-TH")
            : "-",
        }));

        this.page = 1;
      } catch (err) {
        Swal.fire({
          icon: "error",
          title: "โหลดข้อมูลไม่สำเร็จ",
          text: err.response?.data?.message || "ไม่สามารถโหลดข้อมูลพนักงานได้",
        });
      } finally {
        this.loading = false;
      }
    },

    // ================= TOGGLE STATUS =================
    async toggleStatus(emp) {
      const result = await Swal.fire({
        title: "ยืนยันการเปลี่ยนสถานะ",
        text: `ต้องการเปลี่ยนสถานะของ ${emp.name} ใช่หรือไม่?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "ยืนยัน",
        cancelButtonText: "ยกเลิก",
        confirmButtonColor: "#2563eb",
        cancelButtonColor: "#6b7280",
      });

      if (!result.isConfirmed) return;

      try {
        await api.patch(`/employees/${emp.employeeCode}/status`);

        emp.status = emp.status === "active" ? "inactive" : "active";

        Swal.fire({
          icon: "success",
          title: "สำเร็จ",
          text: "เปลี่ยนสถานะเรียบร้อยแล้ว",
          timer: 1200,
          showConfirmButton: false,
        });
      } catch (err) {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: err.response?.data?.message || "เปลี่ยนสถานะไม่สำเร็จ",
        });
      }
    },
    exportCSV() {
      if (!this.filteredEmployees.length) {
        Swal.fire({
          icon: "info",
          title: "ไม่มีข้อมูล",
          text: "ไม่มีข้อมูลสำหรับส่งออก",
        });
        return;
      }

      const headers = [
        "รหัสพนักงาน",
        "ชื่อ",
        "อีเมล",
        "แผนก",
        "ตำแหน่ง",
        "สถานะ",
        "วันเริ่มงาน",
      ];

      const rows = this.filteredEmployees.map((emp) => [
        emp.employeeCode,
        emp.name,
        emp.email,
        emp.division,
        emp.position,
        emp.status,
        emp.startDate,
      ]);

      const csvContent = [headers, ...rows]
        .map((e) => e.map((v) => `"${v ?? ""}"`).join(","))
        .join("\n");

      // ✅ ใส่ BOM ตรงนี้สำคัญมาก
      const BOM = "\uFEFF";
      const blob = new Blob([BOM + csvContent], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `employees_${Date.now()}.csv`;
      link.click();

      URL.revokeObjectURL(url);
    },
    toggleSelectAll() {
      const currentPageCodes = this.paginatedEmployees.map(
        (e) => e.employeeCode
      );

      if (this.isAllSelected) {
        // ยกเลิกเลือกเฉพาะหน้าปัจจุบัน
        this.selectedEmployees = this.selectedEmployees.filter(
          (code) => !currentPageCodes.includes(code)
        );
      } else {
        // เลือกทั้งหมดในหน้าปัจจุบัน
        this.selectedEmployees = Array.from(
          new Set([...this.selectedEmployees, ...currentPageCodes])
        );
      }
    },
  },
  mounted() {
    this.fetchEmployees();
  },
};
</script>


<style scoped>
.employee-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* top actions */
.page-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.right-actions {
  display: flex;
  gap: 10px;
}

/* buttons */
.btn-primary {
  padding: 10px 18px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  background: linear-gradient(135deg, #1e88e5, #005bea);
  box-shadow: 0 8px 18px rgba(0, 91, 234, 0.45);
  transition: transform 0.08s ease, box-shadow 0.12s ease;
  text-decoration: none;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(0, 91, 234, 0.6);
}

.btn-ghost,
.btn-outline {
  padding: 8px 14px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  background: rgba(15, 19, 38, 0.8);
  color: #e5e7f5;
  border: 1px solid rgba(148, 163, 184, 0.25);
  transition: background 0.15s ease, border-color 0.15s ease,
    transform 0.08s ease;
}

.btn-outline {
  background: transparent;
}

.btn-ghost:hover,
.btn-outline:hover {
  background: rgba(30, 64, 175, 0.4);
  border-color: rgba(129, 140, 248, 0.8);
  transform: translateY(-1px);
}

/* card */
.table-card {
  background: #0b1020;
  border-radius: 14px;
  padding: 18px 20px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(148, 163, 184, 0.25);
}

/* header in card */
.table-header {
  display: flex;
  align-items: center;
  margin-bottom: 14px;
  gap: 12px;
}

.table-title {
  font-size: 15px;
  font-weight: 600;
  color: #e5e7f5;
}

.count-pill {
  margin-left: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  color: #9ca3c9;
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.3);
}

.search-wrapper {
  margin-left: auto;
}

.search-input {
  min-width: 220px;
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.9);
  color: #e5e7f5;
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.search-input::placeholder {
  color: #6b7280;
}

.search-input:focus {
  border-color: #3b82f6;
  background: #020617;
}

/* table */
.table-wrapper {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(31, 41, 55, 0.9);
}

.employee-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  color: #e5e7eb;
  background: #020617;
}

.employee-table thead {
  background: #020617;
}

.employee-table th,
.employee-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid rgba(31, 41, 55, 0.9);
}

.employee-table th {
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #9ca3af;
  font-weight: 500;
}

.employee-table tbody tr:hover {
  background: rgba(15, 23, 42, 0.9);
}

/* columns */
.col-check {
  width: 40px;
}

.col-name {
  min-width: 220px;
}

.col-actions {
  width: 120px;
  text-align: right;
}

/* checkbox */
.col-check input[type="checkbox"] {
  accent-color: #3b82f6;
}

/* avatar + name */
.user-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 999px;
  background-size: cover;
  background-position: center;
  background-color: #111827;
  border: 1px solid rgba(148, 163, 184, 0.5);
}

.user-meta .name {
  font-weight: 500;
  font-size: 13px;
}

.user-meta .email {
  font-size: 11px;
  color: #9ca3af;
}

/* status pill */
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid transparent;
}

.status-pill .dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
}

/* active = เขียว */
.status-active {
  border-color: rgba(34, 197, 94, 0.4);
  color: #bbf7d0;
}
.status-active .dot {
  background: #22c55e;
}

/* probation = เหลือง */
.status-probation {
  border-color: rgba(234, 179, 8, 0.5);
  color: #facc15;
}
.status-probation .dot {
  background: #facc15;
}

/* inactive = แดง */
.status-inactive {
  border-color: rgba(248, 113, 113, 0.5);
  color: #fecaca;
}
.status-inactive .dot {
  background: #ef4444;
}

/* mono font for id / date */
.mono {
  font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco,
    Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 12px;
}

/* actions */
.link-btn {
  background: transparent;
  border: none;
  color: #60a5fa;
  font-size: 12px;
  cursor: pointer;
  padding: 0 4px;
}

.link-btn:hover {
  text-decoration: underline;
}

/* empty state */
.empty-row {
  text-align: center;
  padding: 30px 0;
  color: #6b7280;
}

/* pagination */
.pagination-bar {
  display: flex;
  align-items: center;
  margin-top: 14px;
  font-size: 12px;
  color: #9ca3c9;
}

.pagination-info {
  flex: 1;
}

.pagination-buttons {
  display: flex;
  gap: 8px;
}

.page-btn {
  border: none;
  cursor: pointer;
  background: transparent;
  color: #9ca3c9;
  font-size: 12px;
  padding: 0 4px;
}

.page-btn.circle {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  background: #020617;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.page-btn.circle:hover:not(.active):not(:disabled) {
  background: rgba(30, 64, 175, 0.6);
  color: #e5e7f5;
  border-color: rgba(129, 140, 248, 0.9);
}

.page-btn.circle.active {
  background: #111827;
  color: #ffffff;
  border-color: transparent;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: default;
}
/* ===== FILTER PANEL ===== */
.filter-panel {
  margin-top: 10px;
  display: flex;
  gap: 16px;
  padding: 14px 16px;
  border-radius: 14px;
  background: #0b1020;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
  animation: fadeSlide 0.2s ease;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 160px;
}

.filter-item label {
  font-size: 11px;
  color: #9ca3af;
  letter-spacing: 0.04em;
}

.filter-select {
  padding: 8px 12px;
  border-radius: 10px;
  background: #020617;
  color: #e5e7f5;
  border: 1px solid rgba(148, 163, 184, 0.35);
  font-size: 13px;
  outline: none;
  transition: all 0.15s ease;
}

.filter-select:hover {
  border-color: rgba(129, 140, 248, 0.7);
}

.filter-select:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
}

/* animation เวลาปรากฏ */
@keyframes fadeSlide {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
