<template>
  <div class="create-employee">
    <div class="card">
      <h2>เพิ่มพนักงานใหม่</h2>

      <form @submit.prevent="submitForm">
        <div class="form-grid">
          <!-- Employee Name -->
          <div class="form-group">
            <label>ชื่อพนักงาน</label>
            <input
              v-model="form.employeeName"
              :class="{ 'input-error': errors.employeeName }"
              placeholder="ชื่อ นามสกุล"
            />
            <small v-if="errors.employeeName" class="error-text">
              {{ errors.employeeName }}
            </small>
          </div>

          <!-- Age -->
          <div class="form-group">
            <label>อายุ</label>
            <input
              type="number"
              v-model.number="form.age"
              min="15"
              max="80"
              :class="{ 'input-error': errors.age }"
            />
            <small v-if="errors.age" class="error-text">
              {{ errors.age }}
            </small>
          </div>

          <!-- Username (ย้ายมาแทน Phone) -->
          <div class="form-group">
            <label>ชื่อบัญชีผู้ใช้</label>
            <input
              v-model="form.username"
              :class="{ 'input-error': errors.username }"
            />
            <small v-if="errors.username" class="error-text">
              {{ errors.username }}
            </small>
          </div>

          <!-- Email (เหมือนเดิม) -->
          <div class="form-group">
            <label>อีเมล</label>
            <input
              type="email"
              v-model="form.email"
              :class="{ 'input-error': errors.email }"
            />
            <small v-if="errors.email" class="error-text">
              {{ errors.email }}
            </small>
          </div>

          <!-- Password (ย้ายมาแทน Username) -->
          <div class="form-group">
            <label>รหัสผ่าน</label>
            <input
              type="password"
              v-model="form.password"
              :class="{ 'input-error': errors.password }"
            />
            <small v-if="errors.password" class="error-text">
              {{ errors.password }}
            </small>
          </div>

          <!-- Confirm Password (ย้ายมาแทน Password) -->
          <div class="form-group">
            <label>ยืนยันรหัสผ่าน</label>
            <input
              type="password"
              v-model="form.confirmPassword"
              :class="{ 'input-error': errors.confirmPassword }"
            />
            <small v-if="errors.confirmPassword" class="error-text">
              {{ errors.confirmPassword }}
            </small>
          </div>

          <!-- Phone (ย้ายมาแทน Confirm Password) -->
          <div class="form-group">
            <label>เบอร์โทรศัพท์</label>
            <input
              v-model="form.phoneNumber"
              placeholder="0xxxxxxxxx"
              :class="{ 'input-error': errors.phoneNumber }"
            />
            <small v-if="errors.phoneNumber" class="error-text">
              {{ errors.phoneNumber }}
            </small>
          </div>

          <!-- Division -->
          <div class="form-group">
            <label>แผนก</label>
            <select
              v-model="form.division"
              @change="fetchPositionsByDivision"
              :class="{ 'input-error': errors.division }"
            >
              <option disabled value="">-- เลือกแผนก --</option>
              <option v-for="d in divisions" :key="d._id" :value="d._id">
                {{ d.name }}
              </option>
            </select>
            <small v-if="errors.division" class="error-text">
              {{ errors.division }}
            </small>
            <small v-if="loadingDivisions" class="hint">
              กำลังโหลดข้อมูล...
            </small>
          </div>

          <!-- Position -->
          <div class="form-group">
            <label>ตำแหน่ง</label>
            <select
              v-model="form.position"
              :disabled="!form.division || loadingPositions"
              :class="{ 'input-error': errors.position }"
            >
              <option disabled value="">-- เลือกตำแหน่ง --</option>
              <option v-for="p in positions" :key="p._id" :value="p._id">
                {{ p.name }}
              </option>
            </select>
            <small v-if="errors.position" class="error-text">
              {{ errors.position }}
            </small>
            <small v-if="loadingPositions" class="hint">
              กำลังโหลดตำแหน่ง...
            </small>
          </div>

          <!-- Role -->
          <div class="form-group">
            <label>สถานะ</label>
            <select v-model="form.role">
              <option value="employee">พนักงาน</option>
              <option value="owner">เจ้าของร้าน</option>
            </select>
          </div>

          <!-- Status -->
          <div class="form-group">
            <label>บทบาท</label>
            <select v-model="form.status">
              <option value="active">ทำงานอยู่</option>
              <option value="inactive">ไม่ได้ทำงาน</option>
            </select>
          </div>

          <!-- Avatar -->
          <div class="form-group avatar-group">
  <label>รูปพนักงาน</label>

  <div class="avatar-upload">

    <!-- Preview -->
    <div class="avatar-preview">
      <img
        v-if="preview"
        :src="preview"
        alt="preview"
      />
      <span v-else>IMG</span>
    </div>

    <!-- Upload button -->
    <label class="upload-btn">
      เลือกรูป
      <input
        type="file"
        @change="handleFile"
        accept="image/*"
        hidden
      />
    </label>

  </div>

  <small class="hint">รองรับ JPG PNG WEBP (ไม่เกิน 2MB)</small>

  <small v-if="errors.avatar" class="error-text">
    {{ errors.avatar }}
  </small>
</div>
        </div>

        <div class="actions">
          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? 'Creating...' : 'เพิ่มพนักงาน' }}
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
      preview: null,
      // 🔧 NEW
      divisions: [],
      positions: [],
      loadingDivisions: false,
      loadingPositions: false,
      errors: {},
      
      form: {
        employeeName: '',
        age: null,
        phoneNumber: '',
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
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
  const file = e.target.files[0];
  this.avatarFile = file;

  if (file) {
    this.preview = URL.createObjectURL(file);
  }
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

    validateForm() {
      this.errors = {};
      let valid = true;

      const name = this.form.employeeName?.trim();
      const username = this.form.username?.trim();

      // ===== Name =====
      if (!name) {
        this.errors.employeeName = "กรุณากรอกชื่อพนักงาน";
        valid = false;
      } else if (name.length < 3) {
        this.errors.employeeName = "ชื่อต้องมีอย่างน้อย 3 ตัวอักษร";
        valid = false;
      }

      // ===== Age =====
      if (this.form.age !== null) {
        if (this.form.age < 15 || this.form.age > 80) {
          this.errors.age = "อายุต้องอยู่ระหว่าง 15 - 80";
          valid = false;
        }
      }

      // ===== Phone =====
      if (!this.form.phoneNumber) {
        this.errors.phoneNumber = "กรุณากรอกเบอร์โทร";
        valid = false;
      } else if (!/^0\d{9}$/.test(this.form.phoneNumber)) {
        this.errors.phoneNumber = "เบอร์โทรต้องเป็นตัวเลข 10 หลัก และขึ้นต้นด้วย 0";
        valid = false;
      }

      // ===== Email =====
      if (!this.form.email) {
        this.errors.email = "กรุณากรอกอีเมล";
        valid = false;
      } else if (!/\S+@\S+\.\S+/.test(this.form.email)) {
        this.errors.email = "รูปแบบอีเมลไม่ถูกต้อง";
        valid = false;
      }

      // ===== Username =====
      if (!username) {
        this.errors.username = "กรุณากรอก Username";
        valid = false;
      } else if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) {
        this.errors.username =
          "Username ต้องมี 4-20 ตัว และใช้ได้เฉพาะ a-z 0-9 _";
        valid = false;
      }

      // ===== Password =====
      if (!this.form.password) {
        this.errors.password = "กรุณากรอกรหัสผ่าน";
        valid = false;
      } else if (this.form.password.length < 6) {
        this.errors.password = "รหัสผ่านต้องอย่างน้อย 6 ตัว";
        valid = false;
      }

      // ===== Confirm Password =====
      if (!this.form.confirmPassword) {
        this.errors.confirmPassword = "กรุณายืนยันรหัสผ่าน";
        valid = false;
      } else if (this.form.confirmPassword !== this.form.password) {
        this.errors.confirmPassword = "รหัสผ่านไม่ตรงกัน";
        valid = false;
      }

      // ===== Division / Position =====
      if (!this.form.division) {
        this.errors.division = "กรุณาเลือก Division";
        valid = false;
      }

      if (!this.form.position) {
        this.errors.position = "กรุณาเลือก Position";
        valid = false;
      }

      // ===== Relationship Check =====
      const validRelation = this.positions.some(
        (p) => p._id === this.form.position
      );

      if (this.form.position && !validRelation) {
        this.errors.position = "ตำแหน่งไม่สัมพันธ์กับฝ่าย";
        valid = false;
      }

      // ===== Avatar Validation =====
      if (this.avatarFile) {
        const allowed = ["image/jpeg", "image/png", "image/webp"];

        if (!allowed.includes(this.avatarFile.type)) {
          this.errors.avatar = "รองรับเฉพาะไฟล์ JPG PNG WEBP";
          valid = false;
        }

        if (this.avatarFile.size > 2 * 1024 * 1024) {
          this.errors.avatar = "ขนาดไฟล์ต้องไม่เกิน 2MB";
          valid = false;
        }
      }

      return valid;
    },
    resetForm() {
      this.form = {
        employeeName: '',
        age: null,
        phoneNumber: '',
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
        division: '',
        position: '',
        role: 'employee',
        status: 'active'
      };

      this.errors = {};
      this.positions = [];
      this.loadingPositions = false;
      this.avatarFile = null;

      // ⭐ Clear file input UI
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = '';
    },
    async submitForm() {
      this.error = '';

      // ⭐ RUN VALIDATION
      if (!this.validateForm()) return;

      this.loading = true;

      try {
        const formData = new FormData();

        Object.keys(this.form).forEach((key) => {
          if (key !== "confirmPassword") {
            const value = this.form[key];
            formData.append(key, typeof value === "string" ? value.trim() : value);
          }
        });

        if (this.avatarFile) {
          formData.append('avatar', this.avatarFile);
        }

        await api.post('/employees', formData);

        await Swal.fire({
          icon: 'success',
          title: 'สร้างสำเร็จ',
          timer: 1200,
          showConfirmButton: false
        });

        this.resetForm();

      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'สร้างไม่สำเร็จ',
          text: err.response?.data?.message || 'เกิดข้อผิดพลาด'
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

.input-error {
  border-color: #ef4444 !important;
  box-shadow: 0 0 0 1px rgba(239, 68, 68, 0.4);
}

.error-text {
  color: #f87171;
  font-size: 12px;
}

.hint {
  font-size: 12px;
  color: #94a3b8;
}

.avatar-group {
  grid-column: span 2;
}

.avatar-upload {
  display: flex;
  align-items: center;
  gap: 14px;
}

.avatar-preview {
  width: 60px;
  height: 60px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  font-size: 11px;
  color: #9ca3af;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-btn {
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  background: linear-gradient(135deg, #1e88e5, #005bea);
  color: white;
  transition: 0.2s;
}

.upload-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 14px rgba(0, 91, 234, 0.35);
}
</style>