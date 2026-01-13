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
        <p v-if="success" class="success">Employee created successfully</p>
      </form>
    </div>
  </div>
</template>

<script>
import api from '@/services/api';

export default {
  name: 'CreateEmployee',
  data() {
    return {
      loading: false,
      error: '',
      success: false,

      avatarFile: null, // 👈 ไฟล์รูปที่เลือก

      form: {
        employeeName: '',
        age: null,
        phoneNumber: '',
        email: '',
        username: '',
        password: '',
        role: 'employee',
        status: 'active'
      }
    };
  },
  methods: {
    // 👇 รับไฟล์จาก input type="file"
    handleFile(e) {
      this.avatarFile = e.target.files[0];
    },

    async submitForm() {
      this.error = '';
      this.success = false;
      this.loading = true;

      try {
        // ใช้ FormData เพราะมีไฟล์
        const formData = new FormData();

        // ใส่ค่าทุก field ลง FormData
        Object.keys(this.form).forEach((key) => {
          if (this.form[key] !== null) {
            formData.append(key, this.form[key]);
          }
        });

        // ถ้ามีรูปแนบมา
        if (this.avatarFile) {
          formData.append('avatar', this.avatarFile);
        }

        // ส่งไป backend
        await api.post('/employees', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });

        this.success = true;

        // reset form
        this.form = {
          employeeName: '',
          age: null,
          phoneNumber: '',
          email: '',
          username: '',
          password: '',
          role: 'employee',
          status: 'active'
        };

        this.avatarFile = null;
      } catch (err) {
        this.error =
          err.response?.data?.message ||
          'ไม่สามารถสร้างพนักงานได้';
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