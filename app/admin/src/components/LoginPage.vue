<template>
  <div class="login-page">

    <header class="login-header">
      <span class="brand">STOCK SYSTEM</span>
      <span class="page-title">Login</span>
    </header>

    <main class="login-main">
      <section class="login-card">
        <h1 class="login-title">เข้าสู่ระบบ</h1>
        <p class="login-subtitle">เข้าสู่ระบบเพื่อจัดการสต็อกสินค้า</p>

        <form class="login-form" @submit.prevent="login">
          <label class="field">
            <span class="field-label">ชื่อบัญชีผู้ใช้ / อีเมล</span>
            <input
              type="text"
              class="field-input"
              placeholder="you@example.com"
              v-model="username"
            >
          </label>

          <label class="field">
            <span class="field-label">รหัสผ่าน</span>

            <div class="password-wrapper">
              <input
                :type="showPassword ? 'text' : 'password'"
                class="field-input"
                placeholder="••••••••"
                v-model="password"
              />

              <button
                type="button"
                class="eye-btn"
                @click="showPassword = !showPassword"
                aria-label="Toggle password visibility"
              >
                <!-- Eye open -->
                <svg
                  v-if="!showPassword"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>

                <!-- Eye closed -->
                <svg
                  v-else
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.78 21.78 0 0 1 5.06-6.94"/>
                  <path d="M1 1l22 22"/>
                  <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.82 21.82 0 0 1-3.06 4.94"/>
                </svg>
              </button>
            </div>
          </label>

          <button type="submit" class="btn-primary">
            Login
          </button>

          <p v-if="errorMsg" class="error-msg">
            {{ errorMsg }}
          </p>
        </form>
      </section>
    </main>

    <footer class="login-footer">
      © 2025 Stock Management System
    </footer>
  </div>
</template>

<script>
console.log("Current User Data:", localStorage.getItem("user"));
import { useRouter } from "vue-router";
import { ref } from "vue";
import api from "@/services/api"; // ✅ ใช้ api.js แทน axios

export default {
  setup() {
    const router = useRouter();

    const username = ref("");
    const password = ref("");
    const errorMsg = ref("");
    const showPassword = ref(false);

    const login = async () => {
  try {
    errorMsg.value = "";

    const res = await api.post("/auth/login", {
      username: username.value,
      password: password.value,
    });

    // เก็บ token และ user
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));

    // 🔍 เช็ค role แล้ว redirect
    if (res.data.user.role === "employee") {
      router.push("/main/product/productslist");
    } else {
      router.push("/main");
    }

  } catch (err) {
    errorMsg.value =
      err.response?.data?.message || "เข้าสู่ระบบไม่สำเร็จ";
  }
};


    return {
      username,
      password,
      errorMsg,
      login,
      showPassword,
    };
  },
};
</script>

<style scoped>
/* layout หลักเต็มจอ */
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: radial-gradient(circle at top left, #2b2b3c 0%, #15151f 45%, #05050a 100%);
  color: #ffffff;
}

/* header */
.login-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 40px;
  font-size: 13px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.8;
}

.brand {
  font-weight: 600;
}

.page-title {
  font-weight: 400;
}

/* การ์ด */
.login-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 32px 28px;
  border-radius: 16px;
  background-color: #0f101a;
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.55);
}

.login-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.login-subtitle {
  margin: 8px 0 24px;
  font-size: 13px;
  color: #9db2d9;
}

/* Form */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 12px;
  color: #c7cae6;
}

.field-input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #2b2d45;
  background-color: #151628;
  color: #ffffff;
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
}

.field-input::placeholder {
  color: #6c6f90;
}

.field-input:focus {
  border-color: #60a5fa;
  box-shadow: 0 0 0 1px rgba(96, 165, 250, 0.35);
  background-color: #18192c;
}

/* ปุ่มหลัก — Blue Gradient */
.btn-primary {
  margin-top: 8px;
  width: 100%;
  padding: 10px 0;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  background-image: linear-gradient(90deg, #3b82f6, #06b6d4);
  transition: transform 0.12s ease, box-shadow 0.12s ease, opacity 0.12s ease;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
  opacity: 0.95;
}

/* ปุ่มลิงก์ */
.btn-link {
  margin-top: 6px;
  border: none;
  background: none;
  color: #60a5fa;
  font-size: 12px;
  cursor: pointer;
  align-self: flex-start;
  padding: 0;
}

.btn-link:hover {
  text-decoration: underline;
}

/* footer */
.login-footer {
  padding: 12px 40px 18px;
  font-size: 11px;
  color: #7c8bb8;
  text-align: right;
}

.error-msg {
  margin-top: 10px;
  font-size: 13px;
  color: #ff6b6b;
  text-align: center;
}

.password-wrapper {
  position: relative;
  width: 100%;
}

.password-wrapper .field-input {
  padding-right: 44px; /* เว้นที่ให้ icon */
}

.eye-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  color: #6c6f90;
  display: flex;
  align-items: center;
}

.eye-btn svg {
  width: 20px;
  height: 20px;
}

.eye-btn:hover {
  color: #e5e7eb;
}

</style>
