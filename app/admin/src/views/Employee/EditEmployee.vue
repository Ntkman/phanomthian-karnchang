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
        <div class="avatar">
          {{ form.employeeName?.charAt(0) }}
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
          <input v-model="form.employeeName" />
        </div>

        <div class="form-item">
          <label>Username</label>
          <input v-model="form.username" disabled />
        </div>

        <div class="form-item">
          <label>Email</label>
          <input v-model="form.email" />
        </div>

        <div class="form-item">
          <label>Phone Number</label>
          <input v-model="form.phoneNumber" />
        </div>

        <div class="form-item">
          <label>Age</label>
          <input type="number" v-model="form.age" />
        </div>

        <div class="form-item">
          <label>Division</label>
          <input v-model="form.division" />
        </div>

        <div class="form-item">
          <label>Position</label>
          <input v-model="form.position" />
        </div>

        <div class="form-item">
          <label>Role</label>
          <select v-model="form.role">
            <option value="employee">Employee</option>
            <option value="owner">Owner</option>
          </select>
        </div>

        <div class="form-item">
          <label>Status</label>
          <select v-model="form.status">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div class="form-item">
          <label>Start Date</label>
          <input type="date" v-model="form.startDate" />
        </div>

      </div>

      <p v-if="error" class="error-msg">{{ error }}</p>
      <p v-if="success" class="success-msg">บันทึกข้อมูลสำเร็จ</p>
    </div>

  </div>
</template>

<script>
import api from '@/services/api';

export default {
  name: 'EditEmployee',
  data() {
    return {
      employeeCode: this.$route.params.employeeCode,
      form: null,
      loading: false,
      error: '',
      success: false,
    };
  },
  methods: {
    async fetchEmployee() {
      const res = await api.get(`/employees/${this.employeeCode}`);
      const emp = res.data.employee;

      // map ให้ตรงกับ form
      this.form = {
        employeeCode: emp.employeeCode,
        employeeName: emp.employeeName,
        username: emp.username,
        email: emp.email,
        phoneNumber: emp.phoneNumber,
        age: emp.age,
        division: emp.division,
        position: emp.position,
        role: emp.role,
        status: emp.status,
        startDate: emp.startDate
          ? emp.startDate.substring(0, 10)
          : '',
      };
    },

    async save() {
      try {
        this.loading = true;
        this.error = '';
        this.success = false;

        await api.put(`/employees/${this.employeeCode}`, this.form);

        this.success = true;

        // กลับไปหน้า View หลัง save
        setTimeout(() => {
          this.$router.push({
            name: 'ViewEmployee',
            params: { employeeCode: this.employeeCode },
          });
        }, 800);
      } catch (err) {
        this.error =
          err.response?.data?.message || 'ไม่สามารถบันทึกข้อมูลได้';
      } finally {
        this.loading = false;
      }
    },
  },
  mounted() {
    this.fetchEmployee();
  },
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
</style>
