<template>
  <div class="setting-page">
    <div class="table-card">

      <!-- Header -->
      <div class="table-header">
        <div class="table-title">
          Employee Settings
          <span class="count-pill">
            {{ tab === 'division' ? divisions.length : positions.length }} items
          </span>
        </div>

        <div class="tab-switch">
          <button class="tab-btn" :class="{ active: tab === 'division' }" @click="tab = 'division'">Division</button>
          <button class="tab-btn" :class="{ active: tab === 'position' }" @click="tab = 'position'">Position</button>
        </div>
      </div>

      <!-- Action bar -->
      <div class="action-bar">
        <input
          v-if="tab === 'division'"
          v-model="divisionName"
          placeholder="New division name..."
          class="search-input"
        />

        <template v-if="tab === 'position'">
          <input
            v-model="positionName"
            placeholder="New position name..."
            class="search-input"
          />

          <select v-model="selectedDivision" class="search-input">
            <option disabled value="">Select division</option>
            <option v-for="d in divisions" :key="d._id" :value="d._id">
              {{ d.name }}
            </option>
          </select>
        </template>

        <button class="btn-primary" @click="tab === 'division' ? addDivision() : addPosition()">
          + Add
        </button>
      </div>

      <!-- Table -->
      <div class="table-wrapper">
        <table class="employee-table">
          <thead>
            <tr v-if="tab === 'division'">
              <th>#</th>
              <th>DIVISION NAME</th>
              <th class="col-actions"></th>
            </tr>
            <tr v-else>
              <th>#</th>
              <th>POSITION</th>
              <th>DIVISION</th>
              <th class="col-actions"></th>
            </tr>
          </thead>

          <tbody>
            <!-- Division -->
            <template v-if="tab === 'division'">
              <tr v-for="(d, i) in divisions" :key="d._id">
                <td class="mono">{{ i + 1 }}</td>

                <td>
                  <span v-if="editingDivisionIndex !== i">{{ d.name }}</span>
                  <input v-else v-model="editDivisionName" class="edit-input" />
                </td>

                <td class="col-actions">
                  <template v-if="editingDivisionIndex === i">
                    <button class="link-btn" @click="saveDivision(d._id)">Save</button>
                    <button class="link-btn danger" @click="cancelDivision">Cancel</button>
                  </template>
                  <template v-else>
                    <button class="link-btn" @click="startEditDivision(i)">Edit</button>
                    <button class="link-btn danger" @click="removeDivision(d._id)">Delete</button>
                  </template>
                </td>
              </tr>
            </template>

            <!-- Position -->
            <template v-if="tab === 'position'">
              <tr v-for="(p, i) in positions" :key="p._id">
                <td class="mono">{{ i + 1 }}</td>

                <td>
                  <span v-if="editingPositionIndex !== i">{{ p.name }}</span>
                  <input v-else v-model="editPositionName" class="edit-input" />
                </td>

                <td>
                  <span v-if="editingPositionIndex !== i">{{ p.division?.name }}</span>
                  <select v-else v-model="editPositionDivision" class="edit-input">
                    <option v-for="d in divisions" :key="d._id" :value="d._id">
                      {{ d.name }}
                    </option>
                  </select>
                </td>

                <td class="col-actions">
                  <template v-if="editingPositionIndex === i">
                    <button class="link-btn" @click="savePosition(p._id)">Save</button>
                    <button class="link-btn danger" @click="cancelPosition">Cancel</button>
                  </template>
                  <template v-else>
                    <button class="link-btn" @click="startEditPosition(i)">Edit</button>
                    <button class="link-btn danger" @click="removePosition(p._id)">Delete</button>
                  </template>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/services/api'
import Swal from 'sweetalert2'

export default {
  name: "EmployeeSetting",
  data() {
    return {
      tab: "division",

      divisionName: "",
      positionName: "",
      selectedDivision: "",

      divisions: [],
      positions: [],

      editingDivisionIndex: null,
      editingPositionIndex: null,
      editDivisionName: "",
      editPositionName: "",
      editPositionDivision: "",
    };
  },

  mounted() {
    this.fetchDivisions();
    this.fetchPositions();
  },

  methods: {
    // ===== FETCH =====
    async fetchDivisions() {
      const res = await api.get('/divisions');
      this.divisions = res.data;
    },

    async fetchPositions() {
      const res = await api.get('/positions');
      this.positions = res.data;
    },

    // ===== DIVISION =====
    async addDivision() {
        if (!this.divisionName) {
            return Swal.fire({
            icon: 'warning',
            title: 'ข้อมูลไม่ครบ',
            text: 'กรุณากรอกชื่อฝ่าย (Division)'
            });
        }

        try {
            await api.post('/divisions', { name: this.divisionName });

            await Swal.fire({
            icon: 'success',
            title: 'เพิ่มสำเร็จ',
            text: 'เพิ่มฝ่ายเรียบร้อยแล้ว',
            timer: 1200,
            showConfirmButton: false
            });

            this.divisionName = "";
            this.fetchDivisions();

        } catch (err) {
            Swal.fire({
            icon: 'error',
            title: 'เพิ่มไม่สำเร็จ',
            text: err.response?.data?.message || 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์'
            });
        }
    },

    async removeDivision(id) {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ',
            text: 'คุณต้องการลบฝ่ายนี้ใช่หรือไม่?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#2563eb',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ลบ',
            cancelButtonText: 'ยกเลิก'
        });

        if (!result.isConfirmed) return;

        try {
            await api.delete(`/divisions/${id}`);

            await Swal.fire({
            icon: 'success',
            title: 'ลบสำเร็จ',
            text: 'ลบฝ่ายเรียบร้อยแล้ว',
            timer: 1200,
            showConfirmButton: false
            });

            this.fetchDivisions();

        } catch (err) {
            Swal.fire({
            icon: 'error',
            title: 'ไม่สามารถลบได้',
            text: err.response?.data?.message || 'ไม่สามารถลบข้อมูลนี้ได้'
            });
        }
    },

    startEditDivision(i) {
      this.editingDivisionIndex = i;
      this.editDivisionName = this.divisions[i].name;
    },

    async saveDivision(id) {
        if (!this.editDivisionName) {
            return Swal.fire({
            icon: 'warning',
            title: 'ข้อมูลไม่ครบ',
            text: 'กรุณากรอกชื่อฝ่าย'
            });
        }

        try {
            await api.put(`/divisions/${id}`, { name: this.editDivisionName });

            await Swal.fire({
            icon: 'success',
            title: 'แก้ไขสำเร็จ',
            timer: 1000,
            showConfirmButton: false
            });

            this.cancelDivision();
            this.fetchDivisions();

        } catch (err) {
            Swal.fire({
            icon: 'error',
            title: 'แก้ไขไม่สำเร็จ',
            text: err.response?.data?.message || 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์'
            });
        }
    },

    cancelDivision() {
      this.editingDivisionIndex = null;
      this.editDivisionName = "";
    },

    // ===== POSITION =====
    async addPosition() {
        if (!this.positionName || !this.selectedDivision) {
            return Swal.fire({
            icon: 'warning',
            title: 'ข้อมูลไม่ครบ',
            text: 'กรุณากรอกชื่อตำแหน่งและเลือกฝ่าย'
            });
        }

        try {
            await api.post('/positions', {
            name: this.positionName,
            division: this.selectedDivision,
            });

            await Swal.fire({
            icon: 'success',
            title: 'เพิ่มสำเร็จ',
            text: 'เพิ่มตำแหน่งเรียบร้อยแล้ว',
            timer: 1200,
            showConfirmButton: false
            });

            this.positionName = "";
            this.selectedDivision = "";
            this.fetchPositions();

        } catch (err) {
            Swal.fire({
            icon: 'error',
            title: 'เพิ่มไม่สำเร็จ',
            text: err.response?.data?.message || 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์'
            });
        }
    },

    async removePosition(id) {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ',
            text: 'คุณต้องการลบตำแหน่งนี้ใช่หรือไม่?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#2563eb',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ลบ',
            cancelButtonText: 'ยกเลิก'
        });

        if (!result.isConfirmed) return;

        try {
            await api.delete(`/positions/${id}`);

            await Swal.fire({
            icon: 'success',
            title: 'ลบสำเร็จ',
            text: 'ลบตำแหน่งเรียบร้อยแล้ว',
            timer: 1200,
            showConfirmButton: false
            });

            this.fetchPositions();

        } catch (err) {
            Swal.fire({
            icon: 'error',
            title: 'ไม่สามารถลบได้',
            text: err.response?.data?.message || 'ไม่สามารถลบข้อมูลนี้ได้'
            });
        }
    },

    startEditPosition(i) {
      this.editingPositionIndex = i;
      this.editPositionName = this.positions[i].name;
      this.editPositionDivision = this.positions[i].division?._id;
    },

    async savePosition(id) {
        if (!this.editPositionName || !this.editPositionDivision) {
            return Swal.fire({
            icon: 'warning',
            title: 'ข้อมูลไม่ครบ',
            text: 'กรุณากรอกชื่อตำแหน่งและเลือกฝ่าย'
            });
        }

        try {
            await api.put(`/positions/${id}`, {
            name: this.editPositionName,
            division: this.editPositionDivision,
            });

            await Swal.fire({
            icon: 'success',
            title: 'แก้ไขสำเร็จ',
            timer: 1000,
            showConfirmButton: false
            });

            this.cancelPosition();
            this.fetchPositions();

        } catch (err) {
            Swal.fire({
            icon: 'error',
            title: 'แก้ไขไม่สำเร็จ',
            text: err.response?.data?.message || 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์'
            });
        }
    },

    cancelPosition() {
      this.editingPositionIndex = null;
      this.editPositionName = "";
      this.editPositionDivision = "";
    },
  },
};
</script>


<style scoped>
.setting-page {
  display: flex;
  flex-direction: column;
}

/* same theme as ManageEmployee */
.table-card {
  background: #0b1020;
  border-radius: 14px;
  padding: 18px 20px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(148, 163, 184, 0.25);
}

.table-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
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

.tab-switch {
  margin-left: auto;
  display: flex;
  gap: 6px;
}

.tab-btn {
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #020617;
  border: 1px solid rgba(148, 163, 184, 0.4);
  color: #9ca3c9;
  cursor: pointer;
}

.tab-btn.active {
  background: rgba(30, 64, 175, 0.6);
  color: #fff;
  border-color: rgba(129, 140, 248, 0.9);
}

.action-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
}

.search-input,
.edit-input {
  min-width: 200px;
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.9);
  color: #e5e7f5;
  font-size: 13px;
  outline: none;
}

.btn-primary {
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 13px;
  color: #fff;
  background: linear-gradient(135deg, #1e88e5, #005bea);
  border: none;
  cursor: pointer;
}

.table-wrapper {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(31, 41, 55, 0.9);
}

.employee-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  background: #020617;
  color: #e5e7eb;
}

.employee-table th,
.employee-table td {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(31, 41, 55, 0.9);
}

.employee-table th {
  font-size: 11px;
  text-transform: uppercase;
  color: #9ca3af;
}

.mono {
  font-family: ui-monospace;
  font-size: 12px;
}

.col-actions {
  text-align: right;
}

.link-btn {
  background: none;
  border: none;
  font-size: 12px;
  color: #60a5fa;
  cursor: pointer;
  padding: 0 6px;
}

.link-btn:hover {
  text-decoration: underline;
}

.link-btn.danger {
  color: #f87171;
}

.empty-row {
  text-align: center;
  padding: 24px;
  color: #6b7280;
}
</style>
