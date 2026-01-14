<template>
  <div class="create-employee">
    <div class="card">
      <h2>Create Employee</h2>

      <form @submit.prevent="submitForm">
        <div class="form-grid">
          <div class="form-group">
            <label>Employee Name</label>
            <input v-model="form.employeeName" required placeholder="Full name" />
          </div>

          <div class="form-group">
            <label>Age</label>
            <input type="number" v-model.number="form.age" min="15" max="80" />
          </div>

          <div class="form-group">
            <label>Phone Number</label>
            <input v-model="form.phoneNumber" required placeholder="0xxxxxxxxx" />
          </div>

          <div class="form-group">
            <label>Email</label>
            <input type="email" v-model="form.email" required />
          </div>

          <div class="form-group">
            <label>Username</label>
            <input v-model="form.username" required />
          </div>

          <div class="form-group">
            <label>Password</label>
            <input type="password" v-model="form.password" required minlength="6" />
          </div>

          <!-- 🔧 NEW: Division -->
          <div class="form-group">
            <label>Division</label>
            <select v-model="form.division" @change="fetchPositionsByDivision" required>
              <option disabled value="">-- เลือกฝ่าย --</option>
              <option v-for="d in divisions" :key="d._id" :value="d._id">
                {{ d.name }}
              </option>
            </select>
            <small v-if="loadingDivisions" class="hint">กำลังโหลดข้อมูล...</small>
          </div>

          <!-- 🔧 NEW: Position -->
          <div class="form-group">
            <label>Position</label>
            <select
              v-model="form.position"
              :disabled="!form.division || loadingPositions"
              :title="!form.division ? 'กรุณาเลือก Division ก่อน' : ''"
              required
            >
              <option disabled value="">-- เลือกตำแหน่ง --</option>
              <option v-for="p in positions" :key="p._id" :value="p._id">
                {{ p.name }}
              </option>
            </select>
            <small v-if="loadingPositions" class="hint">กำลังโหลดตำแหน่ง...</small>
          </div>

          <div class="form-group">
            <label>Role</label>
            <select v-model="form.role">
              <option value="employee">Employee</option>
              <option value="owner">Owner</option>
            </select>
          </div>

          <div class="form-group">
            <label>Status</label>
            <select v-model="form.status">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div class="form-group">
            <label>Avatar</label>
            <input type="file" @change="handleFile" accept="image/*" />
          </div>
        </div>

        <div class="actions">
          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? 'Creating...' : 'Create Employee' }}
          </button>
        </div>

        <p v-if="error" class="error">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script>
import api from '@/services/api'
import Swal from 'sweetalert2' // 🔧 NEW

export default {
  name: 'CreateEmployee',
  data() {
    return {
      loading: false,
      error: '',
      avatarFile: null,

      // 🔧 NEW
      divisions: [],
      positions: [],
      loadingDivisions: false,
      loadingPositions: false,

      form: {
        employeeName: '',
        age: null,
        phoneNumber: '',
        email: '',
        username: '',
        password: '',
        division: '',      // 🔧 NEW
        position: '',      // 🔧 NEW
        role: 'employee',
        status: 'active'
      }
    };
  },

  // 🔧 NEW
  mounted() {
    this.fetchDivisions();
  },

  methods: {
    handleFile(e) {
      this.avatarFile = e.target.files[0];
    },

    // 🔧 NEW
    async fetchDivisions() {
      try {
        this.loadingDivisions = true;
        const res = await api.get('/divisions');
        this.divisions = res.data;
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'โหลดข้อมูลไม่สำเร็จ',
          text: 'ไม่สามารถโหลดรายชื่อ Division ได้'
        });
      } finally {
        this.loadingDivisions = false;
      }
    },

    // 🔧 NEW
    async fetchPositionsByDivision() {
      this.form.position = '';
      this.positions = [];

      if (!this.form.division) return;

      try {
        this.loadingPositions = true;
        const res = await api.get(`/positions?division=${this.form.division}`);
        this.positions = res.data;
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'โหลดข้อมูลไม่สำเร็จ',
          text: 'ไม่สามารถโหลด Position ของ Division นี้ได้'
        });
      } finally {
        this.loadingPositions = false;
      }
    },

    async submitForm() {
      this.error = '';
      this.loading = true;

      // 🔧 NEW: validate ความสัมพันธ์
      const valid = this.positions.some(p => p._id === this.form.position);
      if (!valid) {
        this.loading = false;
        return Swal.fire({
          icon: 'warning',
          title: 'ข้อมูลไม่ถูกต้อง',
          text: 'ตำแหน่งที่เลือกไม่สัมพันธ์กับฝ่าย'
        });
      }

      try {
        const formData = new FormData();

        Object.keys(this.form).forEach((key) => {
          if (this.form[key] !== null) {
            formData.append(key, this.form[key]);
          }
        });

        if (this.avatarFile) {
          formData.append('avatar', this.avatarFile);
        }

        await api.post('/employees', formData);

        await Swal.fire({
          icon: 'success',
          title: 'สร้างสำเร็จ',
          text: 'เพิ่มพนักงานเรียบร้อยแล้ว',
          timer: 1200,
          showConfirmButton: false
        });

        // reset
        this.form = {
          employeeName: '',
          age: null,
          phoneNumber: '',
          email: '',
          username: '',
          password: '',
          division: '',
          position: '',
          role: 'employee',
          status: 'active'
        };

        this.positions = [];
        this.avatarFile = null;

      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'สร้างไม่สำเร็จ',
          text: err.response?.data?.message || 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์'
        });
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.create-employee {
  display: flex;
  justify-content: center;
}

.card {
  width: 100%;
  max-width: 720px;
  background: #0b1020;
  border-radius: 14px;
  padding: 24px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
}

h2 {
  margin-bottom: 18px;
  color: #e5e7f5;
  font-size: 18px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

label {
  font-size: 12px;
  color: #9ca3af;
}

input,
select {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.9);
  color: #e5e7f5;
  font-size: 13px;
  outline: none;
}

input:focus,
select:focus {
  border-color: #3b82f6;
}

.actions {
  margin-top: 22px;
  display: flex;
  justify-content: flex-end;
}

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
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  margin-top: 12px;
  color: #f87171;
  font-size: 13px;
}

.success {
  margin-top: 12px;
  color: #34d399;
  font-size: 13px;
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>