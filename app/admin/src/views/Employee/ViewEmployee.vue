<template>
  <div class="employee-view">

    <!-- Header -->
    <div class="page-header">
      <h2>รายละเอียดพนักงาน</h2>

      <router-link
        :to="{ name: 'EditEmployee', params: { employeeCode } }"
        class="btn-primary"
      >
        แก้ไข
      </router-link>
    </div>

    <!-- Profile Card -->
    <!-- Loading -->
    <div v-if="loading" class="profile-card">
      กำลังโหลดข้อมูล...
    </div>

    <!-- Error -->
    <div v-else-if="error" class="profile-card">
      {{ error }}
    </div>

    <!-- Success -->
    <div class="profile-card" v-else>
      <div class="profile-top">
        <div class="avatar">
          <!-- ถ้ามี avatar -->
          <img
            v-if="employee.avatar"
            :src="fullAvatarUrl"
            alt="avatar"
          />

          <!-- ถ้าไม่มี avatar -->
          <span v-else>
            {{ employee?.employeeName?.charAt(0) || '?' }}
          </span>
        </div>

        <div class="meta">
          <h3>{{ employee.employeeName }}</h3>
          <p class="code">#{{ employee.employeeCode }}</p>

          <span class="status" :class="employee.status">
  {{ translateStatus(employee.status) }}
</span>
        </div>
      </div>

      <!-- Info Grid -->
      <div class="info-grid">

        <div class="info-item">
          <label>ชื่อพนักงาน</label>
          <span>{{ employee.username }}</span>
        </div>

        <div class="info-item">
          <label>อีเมล</label>
          <span>{{ employee.email }}</span>
        </div>

        <div class="info-item">
          <label>เบอร์โทรศัพท์</label>
          <span>{{ employee.phoneNumber }}</span>
        </div>

        <div class="info-item">
          <label>อายุ</label>
          <span>{{ employee.age || '-' }}</span>
        </div>

        <div class="info-item">
          <label>แผนก</label>
          <span>{{ employee.division?.name || '-' }}</span>
        </div>

        <div class="info-item">
          <label>ตำแหน่ง</label>
          <span>{{ employee.position?.name || '-' }}</span>
        </div>

        <div class="info-item">
          <label>หน้าที่</label>
          <span>{{ employee.role }}</span>
        </div>

        <div class="info-item">
          <label>วันเริ่มงาน</label>
          <span>{{ formatDate(employee.startDate) }}</span>
        </div>

      </div>
    </div>

  </div>
</template>

<script>
import api, { BASE_URL } from '@/services/api';
export default {
  name: 'ViewEmployee',
  data() {
    return {
      employee: null,
      employeeCode: this.$route.params.employeeCode,
      loading: true,
      error: null
    };
  },
  computed: {
    fullAvatarUrl() {
  if (!this.employee?.avatar) return '';

  const normalized = this.employee.avatar.replace(/\\/g, '/');
  return `${BASE_URL}${normalized}`;
}
  },
  methods: {
  async fetchEmployee() {
    try {
      this.loading = true;
      this.error = null;

      const res = await api.get(`/employees/${this.employeeCode}`);
      this.employee = res.data.employee;
    } catch (err) {
      this.error = 'ไม่พบข้อมูลพนักงาน';
      console.error(err);
    } finally {
      this.loading = false;
    }
  },

  formatDate(date) {
    return new Date(date).toLocaleDateString('th-TH');
  },

  translateStatus(status) {
    const map = {
      active: "ทำงานอยู่",
      inactive: "ไม่ได้ทำงาน"
    }
    return map[status] || status
  }
},
  mounted() {
    this.fetchEmployee();
  },
};
</script>

<style scoped>
.employee-view {
  max-width: 900px;
  margin: auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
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
}

.meta h3 {
  margin: 0;
}

.code {
  font-size: 12px;
  color: #9ca3af;
}

.status {
  margin-top: 6px;
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
}

.status.active {
  background: rgba(34, 197, 94, 0.2);
  color: #bbf7d0;
}

.status.inactive {
  background: rgba(239, 68, 68, 0.2);
  color: #fecaca;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item label {
  display: block;
  font-size: 11px;
  color: #9ca3af;
}

.info-item span {
  font-size: 14px;
  font-weight: 500;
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
  overflow: hidden; /* ⭐ สำคัญมาก */
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
