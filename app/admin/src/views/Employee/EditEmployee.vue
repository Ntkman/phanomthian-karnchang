<template>
  <div class="employee-edit">

    <!-- Header -->
    <div class="page-header">
      <h2>Edit Employee</h2>

      <div class="actions">
        <router-link
          :to="{ name: 'ViewEmployee', params: { employeeCode } }"
          class="btn-outline"
        >
          Cancel
        </router-link>

        <button
          class="btn-primary"
          :disabled="loading"
          @click="save"
        >
          {{ loading ? 'Saving...' : 'Save Changes' }}
        </button>
      </div>
    </div>

    <!-- Form Card -->
    <div class="profile-card" v-if="form">

      <!-- Top Profile -->
      <div class="profile-top">
        <div class="avatar-wrapper">
          <div class="avatar">
            <img v-if="previewAvatar" :src="previewAvatar" />
            <span v-else>{{ form.employeeName?.charAt(0) || '?' }}</span>
          </div>

          <label class="upload-btn">
            Change Avatar
            <input type="file" accept="image/*" @change="handleAvatar" hidden />
          </label>
        </div>

        <div class="meta">
          <h3>{{ form.employeeName }}</h3>
          <p class="code">#{{ form.employeeCode }}</p>
        </div>
      </div>

      <!-- Form Grid -->
      <div class="form-grid">

        <div class="form-item">
          <label>Employee Name</label>
          <input v-model="form.employeeName" :disabled="!canEditSensitive" />
        </div>

        <div class="form-item">
          <label>Username</label>
          <input v-model="form.username" disabled />
        </div>

        <div class="form-item">
          <label>Email</label>
          <input v-model="form.email" :disabled="!canEditSensitive" />
        </div>

        <div class="form-item">
          <label>Phone Number</label>
          <input v-model="form.phoneNumber" :disabled="!canEditSensitive" />
        </div>

        <div class="form-item">
          <label>Age</label>
          <input type="number" v-model="form.age" :disabled="!canEditSensitive" />
        </div>

        <div class="form-item">
          <label>Role</label>
          <select v-model="form.role" :disabled="!isOwner">
            <option value="employee">Employee</option>
            <option value="owner">Owner</option>
          </select>
        </div>

        <div class="form-item">
          <label>Division</label>
          <select v-model="form.division" @change="fetchPositionsByDivision">
            <option disabled value="">-- เลือกฝ่าย --</option>
            <option v-for="d in divisions" :key="d._id" :value="d._id">
              {{ d.name }}
            </option>
          </select>
        </div>

        <div class="form-item">
          <label>Position</label>
          <select v-model="form.position" :disabled="!form.division">
            <option disabled value="">-- เลือกตำแหน่ง --</option>
            <option v-for="p in positions" :key="p._id" :value="p._id">
              {{ p.name }}
            </option>
          </select>
        </div>

        <div class="form-item">
          <label>Status</label>
          <select v-model="form.status" :disabled="!isOwner">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div class="form-item">
          <label>Start Date</label>
          <input type="date" v-model="form.startDate" />
        </div>

        <div v-if="isSelf" style="margin-top:20px">
          <button class="btn-outline" @click="resetPassword">
            Reset Password
          </button>
        </div>

      </div>

      <p v-if="error" class="error-msg">{{ error }}</p>
      <p v-if="success" class="success-msg">บันทึกข้อมูลสำเร็จ</p>
    </div>

  </div>
</template>

<script>
import api from '@/services/api';
import Swal from 'sweetalert2';

export default {
  name: 'EditEmployee',
  data() {
    return {
      employeeCode: this.$route.params.employeeCode,
      form: null,
      loading: false,
      error: '',
      avatarFile: null,
      previewAvatar: null,

      divisions: [],
      positions: [],

      currentUser: JSON.parse(localStorage.getItem('user'))
    };
  },
  computed: {
    isOwner() {
      return this.currentUser?.role === 'owner';
    },
    isSelf() {
      return this.currentUser?.employeeCode === this.form?.employeeCode;
    },

    canEditSensitive() {
      // แก้ข้อมูล sensitive ได้ เฉพาะ:
      // - แก้ของตัวเอง
      return this.isSelf;
    }
  },
  methods: {
    async fetchDivisions() {
      const res = await api.get('/divisions');
      this.divisions = res.data;
    },

    async fetchPositionsByDivision() {
      if (!this.form.division) {
        this.positions = [];
        return;
      }

      const res = await api.get(`/positions?division=${this.form.division}`);
      this.positions = res.data;
    },

    async fetchEmployee() {
      try {
        this.loading = true;

        await this.fetchDivisions();

        const res = await api.get(`/employees/${this.employeeCode}`);
        const emp = res.data.employee;

        this.form = {
          employeeCode: emp.employeeCode,
          employeeName: emp.employeeName,
          username: emp.username,
          email: emp.email,
          phoneNumber: emp.phoneNumber,
          age: emp.age,
          division: emp.division?._id || '',
          position: emp.position?._id || '',
          role: emp.role,
          status: emp.status,
          startDate: emp.startDate?.substring(0, 10) || '',
        };

        await this.fetchPositionsByDivision();

        if (emp.avatar) {
          this.previewAvatar = `http://localhost:5000${emp.avatar}`;
        }
      } catch (err) {
        this.error = 'ไม่พบข้อมูลพนักงาน';
      } finally {
        this.loading = false;
      }
    },

    handleAvatar(e) {
      const file = e.target.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        return Swal.fire('ไฟล์ไม่ถูกต้อง', 'กรุณาเลือกไฟล์รูป', 'warning');
      }

      this.avatarFile = file;
      this.previewAvatar = URL.createObjectURL(file);
    },

    async save() {
      const confirm = await Swal.fire({
        title: 'ยืนยันการบันทึก?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'บันทึก',
        cancelButtonText: 'ยกเลิก'
      });

      if (!confirm.isConfirmed) return;

      if (!this.form.employeeName.trim()) {
        return Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ', 'warning');
      }

      try {
        this.loading = true;

        const fd = new FormData();
        for (const key in this.form) {
          fd.append(key, this.form[key]);
        }

        if (this.avatarFile) {
          fd.append('avatar', this.avatarFile);
        }

        await api.put(`/employees/${this.employeeCode}`, fd);

        await Swal.fire({
          icon: 'success',
          title: 'บันทึกสำเร็จ',
          timer: 1200,
          showConfirmButton: false
        });

        this.$router.push({
          name: 'ViewEmployee',
          params: { employeeCode: this.employeeCode },
        });

      } catch (err) {
        Swal.fire(
          'บันทึกไม่สำเร็จ',
          err.response?.data?.message || 'เกิดข้อผิดพลาด',
          'error'
        );
      } finally {
        this.loading = false;
      }
    },

    async resetPassword() {
      const { value: newPass } = await Swal.fire({
        title: 'ตั้งรหัสผ่านใหม่',
        input: 'password',
        inputLabel: 'อย่างน้อย 6 ตัวอักษร',
        showCancelButton: true
      });

      if (!newPass || newPass.length < 6) return;

      try {
        await api.patch(`/employees/${this.employeeCode}/reset-password`, {
          password: newPass
        });

        Swal.fire('สำเร็จ', 'รีเซ็ตรหัสผ่านเรียบร้อย', 'success');
      } catch {
        Swal.fire('ผิดพลาด', 'ไม่สามารถรีเซ็ตรหัสผ่านได้', 'error');
      }
    }
  },

  mounted() {
    this.fetchEmployee();
  }
};
</script>

<style scoped>
.employee-edit {
  max-width: 900px;
  margin: auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.actions {
  display: flex;
  gap: 10px;
}

.profile-card {
  background: #0b1020;
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(148, 163, 184, 0.25);
}

.profile-top {
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
}

.avatar {
  width: 72px;
  height: 72px;
  border-radius: 999px;
  background: linear-gradient(135deg, #1e88e5, #005bea);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: bold;
  color: white;
  overflow: hidden; 
}

.meta h3 {
  margin: 0;
}

.code {
  font-size: 12px;
  color: #9ca3af;
}

/* form */
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.form-item label {
  display: block;
  font-size: 11px;
  color: #9ca3af;
  margin-bottom: 4px;
}

.form-item input,
.form-item select {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #2b2d45;
  background: #151628;
  color: #fff;
  font-size: 14px;
}

.form-item input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* buttons */
.btn-primary {
  padding: 10px 18px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #1e88e5, #005bea);
  color: white;
  cursor: pointer;
}

.btn-outline {
  padding: 10px 18px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: transparent;
  color: #e5e7f5;
  cursor: pointer;
}

/* messages */
.error-msg {
  margin-top: 14px;
  color: #f87171;
  font-size: 13px;
}

.success-msg {
  margin-top: 14px;
  color: #34d399;
  font-size: 13px;
}
.avatar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-btn {
  font-size: 11px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.6);
  color: #c7d2fe;
  cursor: pointer;
  transition: all 0.15s ease;
}

.upload-btn:hover {
  background: rgba(30, 64, 175, 0.6);
  border-color: rgba(129, 140, 248, 0.9);
}
</style>
