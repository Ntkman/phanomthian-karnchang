<template>
  <div class="employee-edit">
    <!-- Header -->
    <div class="page-header">
      <h2>ตั้งค่าโปรไฟล์</h2>
      <div class="actions">
        <button class="btn-primary" :disabled="loading || !form" @click="save">
          {{ loading ? "กำลังบันทึก..." : "บันทึก" }}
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
            <span v-else-if="form && form.employeeName">
              {{ form.employeeName.charAt(0) }}
            </span>
            <span v-else>?</span>
          </div>

          <label class="upload-btn">
            เปลี่ยนรูปภาพ
            <input type="file" accept="image/*" @change="handleAvatar" hidden />
          </label>
        </div>

        <div class="meta">
          <h3>{{ form.employeeName }}</h3>
        </div>
      </div>

      <!-- Form Grid -->
      <div class="form-grid">
        <div class="form-item">
          <label>ชื่อพนักงาน</label>
          <input v-model="form.employeeName" />
        </div>

        <div class="form-item">
          <label>ชื่อบัญชีผู้ใช้</label>
          <input v-model="form.username" disabled />
        </div>

        <div class="form-item">
          <label>อีเมล</label>
          <input v-model="form.email" />
        </div>

        <div class="form-item">
          <label>เบอร์โทรศัพท์</label>
          <input v-model="form.phoneNumber" />
        </div>

        <div class="form-item">
          <label>อายุ</label>
          <input type="number" v-model="form.age" min="15" max="80" />
        </div>
        <div style="margin-top: 20px">
          <button class="btn-outline" @click="resetPassword">
            เปลี่ยนรหัสผ่าน
          </button>
        </div>
      </div>

      <p v-if="error" class="error-msg">{{ error }}</p>
    </div>
  </div>
</template>

<script>
import api, { BASE_URL } from "@/services/api";
import Swal from "sweetalert2";

export default {
  name: "ProfileSettings",
  data() {
    return {
      form: null,
      loading: false,
      error: "",
      avatarFile: null,
      previewAvatar: null,
    };
  },
  computed: {
    avatarLetter() {
      if (!this.form || !this.form.employeeName) return "?";
      return this.form.employeeName.charAt(0);
    },
  },

  methods: {
    async fetchProfile() {
      try {
        this.loading = true;

        const res = await api.get("/me");

        this.form = {
          employeeName: res.data.employeeName,
          username: res.data.username,
          email: res.data.email,
          phoneNumber: res.data.phoneNumber,
          age: res.data.age,
        };

        if (res.data.avatar) {
  this.previewAvatar = `${BASE_URL}${res.data.avatar.replace(/\\/g, "/")}`;
}
      } catch {
        this.error = "โหลดข้อมูลไม่สำเร็จ";
      } finally {
        this.loading = false;
      }
    },

    handleAvatar(e) {
      const file = e.target.files[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        return Swal.fire("ไฟล์ไม่ถูกต้อง", "กรุณาเลือกไฟล์รูป", "warning");
      }

      this.avatarFile = file;
      this.previewAvatar = URL.createObjectURL(file);
    },

    async save() {
      if (!this.form) return;
      const confirm = await Swal.fire({
        title: "ยืนยันการบันทึก?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "บันทึก",
        cancelButtonText: "ยกเลิก",
      });

      if (!confirm.isConfirmed) return;

      if (!this.form.employeeName || !this.form.employeeName.trim()) {
        return Swal.fire("ข้อมูลไม่ครบ", "กรุณากรอกชื่อ", "warning");
      }
      if (!this.form.email.includes("@")) {
        return Swal.fire(
          "อีเมลไม่ถูกต้อง",
          "กรุณากรอกอีเมลให้ถูกต้อง",
          "warning"
        );
      }

      if (!/^0\d{9}$/.test(this.form.phoneNumber)) {
        return Swal.fire(
          "เบอร์โทรไม่ถูกต้อง",
          "กรุณากรอกเบอร์ 10 หลัก",
          "warning"
        );
      }

      try {
        this.loading = true;

        const fd = new FormData();
        for (const key in this.form) {
          fd.append(key, this.form[key]);
        }

        if (this.avatarFile) {
          fd.append("avatar", this.avatarFile);
        }

        const res = await api.put("/me", fd);

        // 🔁 อัปเดต localStorage.user
        const oldUser = JSON.parse(localStorage.getItem("user")) || {};

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...oldUser,
            employeeName: res.data.employee.employeeName,
            email: res.data.employee.email,
            phoneNumber: res.data.employee.phoneNumber,
            age: res.data.employee.age,
            avatar: res.data.employee.avatar,
          })
        );
        window.dispatchEvent(new Event("user-updated"));
        await this.fetchProfile();

        await Swal.fire({
          icon: "success",
          title: "บันทึกสำเร็จ",
          timer: 1200,
          showConfirmButton: false,
        });
      } catch (err) {
        Swal.fire(
          "บันทึกไม่สำเร็จ",
          err.response?.data?.message || "เกิดข้อผิดพลาด",
          "error"
        );
      } finally {
        this.loading = false;
      }
    },

    async resetPassword() {
      const { value: newPass } = await Swal.fire({
        title: "ตั้งรหัสผ่านใหม่",
        input: "password",
        inputLabel: "อย่างน้อย 6 ตัวอักษร",
        showCancelButton: true,
      });

      if (!newPass || newPass.length < 6) return;

      try {
        await api.patch("/me/password", {
          password: newPass,
        });

        await Swal.fire(
          "สำเร็จ",
          "เปลี่ยนรหัสผ่านแล้ว กรุณาเข้าสู่ระบบใหม่",
          "success"
        );

        localStorage.clear();
        this.$router.push("/");
      } catch {
        Swal.fire("ผิดพลาด", "ไม่สามารถรีเซ็ตรหัสผ่านได้", "error");
      }
    },
  },

  mounted() {
    this.fetchProfile();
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
  overflow: hidden;
}

.meta h3 {
  margin: 0;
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

.form-item input {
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
