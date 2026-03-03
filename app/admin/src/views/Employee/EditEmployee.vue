<template>
  <div class="employee-edit">

    <div class="page-header">
      <h2>แก้ข้อมูลพนักงาน</h2>

      <div class="actions">
        <router-link
          :to="{ name: 'ViewEmployee', params: { employeeCode } }"
          class="btn-outline"
        >
          ยกเลิก
        </router-link>

        <button class="btn-primary" :disabled="loading" @click="save">
          {{ loading ? 'กำลังบันทึก...' : 'บันทึก' }}
        </button>
      </div>
    </div>

    <div class="profile-card" v-if="form">

      <!-- Avatar -->
      <div class="profile-top">
        <div class="avatar-wrapper">
          <div class="avatar">
            <img v-if="previewAvatar" :src="previewAvatar" />
            <span v-else>{{ form.employeeName?.charAt(0) || '?' }}</span>
          </div>

          <label class="upload-btn">
            เปลี่ยนรูปภาพ
            <input type="file" accept="image/*" @change="handleAvatar" hidden />
          </label>

          <small v-if="errors.avatar" class="error-text">
            {{ errors.avatar }}
          </small>
        </div>

        <div class="meta">
          <h3>{{ form.employeeName }}</h3>
          <p class="code">#{{ form.employeeCode }}</p>
        </div>
      </div>

      <div class="form-grid">

        <!-- Name -->
        <div class="form-item">
          <label>ชื่อพนักงาน</label>
          <input v-model="form.employeeName"
                 :class="{ 'input-error': errors.employeeName }" />
          <small v-if="errors.employeeName" class="error-text">
            {{ errors.employeeName }}
          </small>
        </div>

        <!-- Username -->
        <div class="form-item">
          <label>ชื่อบัญชีผู้ใช้</label>
          <input v-model="form.username" disabled />
        </div>

        <!-- Email -->
        <div class="form-item">
          <label>อีเมล</label>
          <input v-model="form.email"
                 :class="{ 'input-error': errors.email }" />
          <small v-if="errors.email" class="error-text">
            {{ errors.email }}
          </small>
        </div>

        <!-- Phone -->
        <div class="form-item">
          <label>เบอร์โทรศัพท์</label>
          <input v-model="form.phoneNumber"
                 :class="{ 'input-error': errors.phoneNumber }" />
          <small v-if="errors.phoneNumber" class="error-text">
            {{ errors.phoneNumber }}
          </small>
        </div>

        <!-- Age -->
        <div class="form-item">
          <label>อายุ</label>
          <input type="number"
                 v-model="form.age"
                 :class="{ 'input-error': errors.age }" />
          <small v-if="errors.age" class="error-text">
            {{ errors.age }}
          </small>
        </div>

        <!-- Division -->
        <div class="form-item">
          <label>แผนก</label>
          <select v-model="form.division"
                  @change="fetchPositionsByDivision"
                  :class="{ 'input-error': errors.division }">
            <option disabled value="">-- เลือกแผนก --</option>
            <option v-for="d in divisions" :key="d._id" :value="d._id">
              {{ d.name }}
            </option>
          </select>
          <small v-if="errors.division" class="error-text">
            {{ errors.division }}
          </small>
        </div>

        <!-- Position -->
        <div class="form-item">
          <label>ตำแหน่ง</label>
          <select v-model="form.position"
                  :disabled="!form.division"
                  :class="{ 'input-error': errors.position }">
            <option disabled value="">-- เลือกตำแหน่ง --</option>
            <option v-for="p in positions" :key="p._id" :value="p._id">
              {{ p.name }}
            </option>
          </select>
          <small v-if="errors.position" class="error-text">
            {{ errors.position }}
          </small>
        </div>

        <div class="form-item">
          <label>สถานะ</label>
          <select v-model="form.status" :disabled="!isOwner">
            <option value="active">ทำงานอยู่</option>
            <option value="inactive">ไม่ได้ทำงาน</option>
          </select>
        </div>

        <div class="form-item">
          <label>วันเริ่มงาน</label>
          <input type="date" v-model="form.startDate" />
        </div>

        <div class="form-item">
          <label>สิทธิ์ผู้ใช้งาน</label>
          <select v-model="form.role" :disabled="!isOwner">
            <option value="employee">พนักงาน</option>
            <option value="owner">ผู้ดูแลระบบ</option>
          </select>
        </div>

        <div v-if="isSelf" style="margin-top:20px">
          <button class="btn-outline" @click="resetPassword">
            เปลี่ยนรหัสผ่าน
          </button>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
import api from '@/services/api'
import Swal from 'sweetalert2'

export default {
  data() {
    return {
      employeeCode: this.$route.params.employeeCode,
      form: null,
      loading: false,
      avatarFile: null,
      previewAvatar: null,
      divisions: [],
      positions: [],
      errors: {}
    }
  },
  computed: {
    isOwner() {
      const user = JSON.parse(localStorage.getItem("user"))
      return user?.role === "owner"
    },
    isSelf() {
      const user = JSON.parse(localStorage.getItem("user"))
      return user?.employeeCode === this.employeeCode
    }
  },

  methods: {
    async fetchDivisions() {
      const res = await api.get('/divisions')
      this.divisions = res.data
    },

    async fetchPositionsByDivision() {
      if (!this.form.division) return this.positions = []
      const res = await api.get(`/positions?division=${this.form.division}`)
      this.positions = res.data
    },

    async fetchEmployee() {
      const res = await api.get(`/employees/${this.employeeCode}`)
      const emp = res.data.employee

      this.form = {
        employeeCode: emp.employeeCode,
        employeeName: emp.employeeName,
        username: emp.username,
        email: emp.email,
        phoneNumber: emp.phoneNumber,
        age: emp.age,
        division: emp.division?._id,
        position: emp.position?._id,
        status: emp.status,
        role: emp.role,
      }

      await this.fetchDivisions()
      await this.fetchPositionsByDivision()

      if (emp.avatar) {
  this.previewAvatar = `${api.defaults.baseURL.replace('/api','')}${emp.avatar}`
}
    },

    handleAvatar(e) {
      const file = e.target.files[0]
      if (!file) return

      const allowed = ["image/jpeg","image/png","image/webp"]

      if (!allowed.includes(file.type)) {
        this.errors.avatar = "ไฟล์ต้องเป็น JPG PNG WEBP"
        return
      }

      if (file.size > 2 * 1024 * 1024) {
        this.errors.avatar = "ไฟล์ต้องไม่เกิน 2MB"
        return
      }

      this.errors.avatar = ""
      this.avatarFile = file
      this.previewAvatar = URL.createObjectURL(file)
    },

    validateForm() {
      this.errors = {}
      let valid = true

      if (!this.form.employeeName?.trim()) {
        this.errors.employeeName = "กรุณากรอกชื่อ"
        valid = false
      }

      if (!/\S+@\S+\.\S+/.test(this.form.email)) {
        this.errors.email = "อีเมลไม่ถูกต้อง"
        valid = false
      }

      if (!/^0\d{9}$/.test(this.form.phoneNumber)) {
        this.errors.phoneNumber = "เบอร์โทรไม่ถูกต้อง"
        valid = false
      }

      if (this.form.age === null || this.form.age === '') {
        this.errors.age = "กรุณากรอกอายุ"
        valid = false
      } else if (this.form.age < 15 || this.form.age > 80) {
        this.errors.age = "อายุต้องมากกว่า 15 และน้อยกว่า 80"
        valid = false
      }

      if (!this.form.division) {
        this.errors.division = "กรุณาเลือกแผนก"
        valid = false
      }

      if (!this.form.position) {
        this.errors.position = "กรุณาเลือกตำแหน่ง"
        valid = false
      }

      return valid
    },

    async save() {
      if (!this.validateForm()) return

      const confirm = await Swal.fire({
        title: 'ยืนยันการบันทึก?',
        showCancelButton: true
      })

      if (!confirm.isConfirmed) return

      const fd = new FormData()

      for (const key in this.form) {
        const val = this.form[key]
        fd.append(key, typeof val === "string" ? val.trim() : val)
      }

      if (this.avatarFile) fd.append('avatar', this.avatarFile)

      await api.put(`/employees/${this.employeeCode}`, fd)

      Swal.fire('บันทึกสำเร็จ','','success')
    }
  },

  mounted() {
    this.fetchEmployee()
  }
}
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
.input-error {
  border-color: #ef4444 !important;
  box-shadow: 0 0 0 1px rgba(239,68,68,0.4);
}

.error-text {
  font-size: 12px;
  color: #f87171;
}
</style>
