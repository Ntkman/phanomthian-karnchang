<template>
  <div class="employee-view">

    <!-- Header -->
    <div class="page-header">
      <h2>Employee Profile</h2>

      <router-link
        :to="{ name: 'EditEmployee', params: { employeeCode } }"
        class="btn-primary"
      >
        Edit
      </router-link>
    </div>

    <!-- Profile Card -->
    <div class="profile-card" v-if="employee">

      <div class="profile-top">
        <div class="avatar">
          {{ employee.employeeName.charAt(0) }}
        </div>

        <div class="meta">
          <h3>{{ employee.employeeName }}</h3>
          <p class="code">#{{ employee.employeeCode }}</p>

          <span class="status" :class="employee.status">
            {{ employee.status }}
          </span>
        </div>
      </div>

      <!-- Info Grid -->
      <div class="info-grid">

        <div class="info-item">
          <label>Username</label>
          <span>{{ employee.username }}</span>
        </div>

        <div class="info-item">
          <label>Email</label>
          <span>{{ employee.email }}</span>
        </div>

        <div class="info-item">
          <label>Phone</label>
          <span>{{ employee.phoneNumber }}</span>
        </div>

        <div class="info-item">
          <label>Age</label>
          <span>{{ employee.age || '-' }}</span>
        </div>

        <div class="info-item">
          <label>Division</label>
          <span>{{ employee.division }}</span>
        </div>

        <div class="info-item">
          <label>Position</label>
          <span>{{ employee.position }}</span>
        </div>

        <div class="info-item">
          <label>Role</label>
          <span>{{ employee.role }}</span>
        </div>

        <div class="info-item">
          <label>Start Date</label>
          <span>{{ formatDate(employee.startDate) }}</span>
        </div>

      </div>
    </div>

  </div>
</template>

<script>
import api from '@/services/api';

export default {
  name: 'ViewEmployee',
  data() {
    return {
      employee: null,
      employeeCode: this.$route.params.employeeCode,
    };
  },
  methods: {
    async fetchEmployee() {
      const res = await api.get(`/employees/${this.employeeCode}`);
      this.employee = res.data.employee;
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString('th-TH');
    },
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
</style>
