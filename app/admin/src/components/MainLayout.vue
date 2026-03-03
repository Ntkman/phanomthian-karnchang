<template>
  <div class="main-layout">
    <!-- Topbar -->
    <header class="topbar">
      <button class="burger" @click="toggleSidebar">
        <span></span><span></span><span></span>
      </button>fullAvatarUrl(

      <div class="topbar-title">คลังอะไหล่</div>

      <div class="topbar-right">
        <div class="user-name-display" v-if="userName">
          {{ userName }}
        </div>

        <div class="profile-wrapper">
          <button class="avatar" @click="toggleProfileMenu">
            <img
              v-if="userAvatar"
              :src="fullAvatarUrl"
              alt="avatar"
              class="avatar-img"
            />
            <span v-else>
              {{ userName ? userName.charAt(0).toUpperCase() : 'U' }}
            </span>
          </button>

          <div v-if="showProfileMenu" class="profile-menu">
            <button class="profile-item" @click="goToSettings">ตั้งค่าโปรไฟล์</button>
            <button class="profile-item logout" @click="logout">ออกจากระบบ</button>
          </div>
        </div>
      </div>
    </header>

    <div class="body">
      <!-- Sidebar -->
      <aside :class="['sidebar', { collapsed: isCollapsed }]">
        <nav class="nav">
          <!-- Dashboard -->
          <router-link to="/main" class="nav-item" v-if="canseeDashboard">
            <span class="icon svg-icon" v-html="icons.dashboard"></span>
            <span class="label" v-if="!isCollapsed">แดชบอร์ด</span>
          </router-link>

          <!-- Employee -->
          <div class="nav-group" v-if="canManageEmployee">
            <button class="nav-item nav-parent" @click="toggleEmployee">
              <span class="icon svg-icon" v-html="icons.employee"></span>
              <span class="label" v-if="!isCollapsed">พนักงาน</span>
              <span
                class="chevron"
                v-if="!isCollapsed"
                :class="{ open: openEmployee }"
                >▾</span
              >
            </button>

            <transition name="submenu">
              <div v-if="openEmployee && !isCollapsed" class="submenu">
                <!-- router-link ใช้ router เดียวกับ routes ใน router.js เรียงตาม path เลย -->
                <router-link
                  to="/main/employee/manage"
                  class="submenu-item"
                  active-class="is-active"
                  >จัดการ</router-link
                >
                <router-link
                  to="/main/employee/create"
                  class="submenu-item"
                  active-class="is-active"
                  >สร้าง</router-link
                >
                <router-link
                  to="/main/employee/setting"
                  class="submenu-item"
                  active-class="is-active"
                >
                  แผนก & ตำแหน่ง
                </router-link>
              </div>
            </transition>
          </div>

          <!-- Ecommerce -->
          <div class="nav-group" v-if="canSeeProduct">
            <button class="nav-item nav-parent" @click="toggleProduct">
              <span class="icon svg-icon" v-html="icons.ecommerce"></span>
              <span class="label" v-if="!isCollapsed">อะไหล่</span>
              <span
                class="chevron"
                v-if="!isCollapsed"
                :class="{ open: openProduct }"
                >▾</span
              >
            </button>

            <transition name="submenu" >
              <div v-if="openProduct && !isCollapsed" class="submenu" >
                <router-link
                v-if="canCreateProduct"
                  to="/main/product/newproduct"
                  class="submenu-item"
                  active-class="is-active"
                  >
                  <!--  v-if="userRole === 'owner'"-->
                    เพิ่มอะไหล่ใหม่</router-link
                >
                <router-link
                  to="/main/product/productslist"
                  class="submenu-item"
                  active-class="is-active"
                  >ภาพรวมอะไหล่</router-link
                >
              </div>
            </transition>
          </div>

          <!-- Stock -->
          <div class="nav-group" v-if="canSeeStock">
            <!--  v-if="userRole === 'owner'"-->
            <button class="nav-item nav-parent" @click="toggleStock">
              <span class="icon svg-icon" v-html="icons.stock"></span>
              <span class="label" v-if="!isCollapsed">คลังอะไหล่</span>
              <span
                class="chevron"
                v-if="!isCollapsed"
                :class="{ open: openStock }"
                >▾</span
              >
            </button>

            <transition name="submenu">
              <div v-if="openStock && !isCollapsed" class="submenu">
                <router-link
                  to="/main/stock/stock-overview"
                  class="submenu-item"
                  active-class="is-active"
                  >ภาพรวมคลังอะไหล่</router-link
                >
                <router-link
                  to="/main/stock/stock-in"
                  class="submenu-item"
                  active-class="is-active"
                  >เพิ่มอะไหล่</router-link
                >
                <router-link
                v-if="canManageStock"
                  to="/main/stock/stock-out"
                  class="submenu-item"
                  active-class="is-active"
                  >เบิกอะไหล่</router-link
                >
                <router-link
                v-if="canManageStock"
                  to="/main/stock/stock-adjustment"
                  class="submenu-item"
                  active-class="is-active"
                  >ปรับดุลคลังอะไหล่</router-link
                >
                <router-link
                v-if="canManageStock"
                  to="/main/stock/stock-history"
                  class="submenu-item"
                  active-class="is-active"
                  >ประวัติการเคลื่อนไหว</router-link
                >
              </div>
            </transition>
          </div>
          <!-- คำขอ -->
           <div class="nav-group" v-if="canViewRequestPage">
            <!--  v-if="userRole === 'owner'"-->
            <button class="nav-item nav-parent" @click="toggleRequest">
              <span class="icon svg-icon" v-html="icons.ecommerce"></span>
              <span class="label" v-if="!isCollapsed">คำร้องขอ</span>
              <span
                class="chevron"
                v-if="!isCollapsed"
                :class="{ open: openRequest }"
                >▾</span
              >
            </button>

            <transition name="submenu">
              <div v-if="openRequest && !isCollapsed" class="submenu">
                <router-link
                  to="/main/request"
                  class="submenu-item"
                  active-class="is-active"
                >
                  คำขอ
                </router-link>
                <router-link
                  to="/main/request/history"
                  class="submenu-item"
                  active-class="is-active"
                >
                  ประวัติคำขอ
                </router-link>
              </div>
            </transition>
          </div>
        </nav>
      </aside>

      <!-- Content -->
      <main class="content">
        <!-- header ของเนื้อหาแต่ละหน้า -->
        <div class="page-header">
          <div class="breadcrumb" v-if="breadcrumb.length">
            <span
              v-for="(item, index) in breadcrumb"
              :key="index"
              class="breadcrumb-item"
            >
              <span v-if="index > 0" class="breadcrumb-sep"> / </span>
              {{ item }}
            </span>
          </div>
          <h1 class="page-title">{{ pageTitle }}</h1>
        </div>

        <!-- เนื้อหาจริงของแต่ละหน้า -->
        <router-view />
      </main>
    </div>
  </div>
</template>

<script>
import { BASE_URL } from '@/services/api';

console.log("Current User Data:", localStorage.getItem("user"));
export default {
  name: "MainLayout",
  data() {
    return {
      isCollapsed: false,
      userNameState: "",
      userRole: '',
      userName: '',
      userAvatar: '', // เช่น "/uploads/1768332207639-811682588.png"
      showProfileMenu: false,
      openEmployee: false,
      openEcommerce: false,
      openProduct: false,
      openOrder: false,
      openStock: false,
      openRequest: false,
      icons: {
        dashboard: `<svg viewBox="0 -0.5 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M9.918 10.0005H7.082C6.66587 9.99708 6.26541 10.1591 5.96873 10.4509C5.67204 10.7427 5.50343 11.1404 5.5 11.5565V17.4455C5.5077 18.3117 6.21584 19.0078 7.082 19.0005H9.918C10.3341 19.004 10.7346 18.842 11.0313 18.5502C11.328 18.2584 11.4966 17.8607 11.5 17.4445V11.5565C11.4966 11.1404 11.328 10.7427 11.0313 10.4509C10.7346 10.1591 10.3341 9.99708 9.918 10.0005Z" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M9.918 4.0006H7.082C6.23326 3.97706 5.52559 4.64492 5.5 5.4936V6.5076C5.52559 7.35629 6.23326 8.02415 7.082 8.0006H9.918C10.7667 8.02415 11.4744 7.35629 11.5 6.5076V5.4936C11.4744 4.64492 10.7667 3.97706 9.918 4.0006Z" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M15.082 13.0007H17.917C18.3333 13.0044 18.734 12.8425 19.0309 12.5507C19.3278 12.2588 19.4966 11.861 19.5 11.4447V5.55666C19.4966 5.14054 19.328 4.74282 19.0313 4.45101C18.7346 4.1592 18.3341 3.9972 17.918 4.00066H15.082C14.6659 3.9972 14.2654 4.1592 13.9687 4.45101C13.672 4.74282 13.5034 5.14054 13.5 5.55666V11.4447C13.5034 11.8608 13.672 12.2585 13.9687 12.5503C14.2654 12.8421 14.6659 13.0041 15.082 13.0007Z" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M15.082 19.0006H17.917C18.7661 19.0247 19.4744 18.3567 19.5 17.5076V16.4936C19.4744 15.6449 18.7667 14.9771 17.918 15.0006H15.082C14.2333 14.9771 13.5256 15.6449 13.5 16.4936V17.5066C13.525 18.3557 14.2329 19.0241 15.082 19.0006Z" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,

        employee: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.5291 7.77C17.4591 7.76 17.3891 7.76 17.3191 7.77C15.7691 7.72 14.5391 6.45 14.5391 4.89C14.5391 3.3 15.8291 2 17.4291 2C19.0191 2 20.3191 3.29 20.3191 4.89C20.3091 6.45 19.0791 7.72 17.5291 7.77Z" fill="#ffffff"/>
          <path d="M20.7916 14.7004C19.6716 15.4504 18.1016 15.7304 16.6516 15.5404C17.0316 14.7204 17.2316 13.8104 17.2416 12.8504C17.2416 11.8504 17.0216 10.9004 16.6016 10.0704C18.0816 9.8704 19.6516 10.1504 20.7816 10.9004C22.3616 11.9404 22.3616 13.6504 20.7916 14.7004Z" fill="#ffffff"/>
          <path d="M6.44016 7.77C6.51016 7.76 6.58016 7.76 6.65016 7.77C8.20016 7.72 9.43016 6.45 9.43016 4.89C9.43016 3.29 8.14016 2 6.54016 2C4.95016 2 3.66016 3.29 3.66016 4.89C3.66016 6.45 4.89016 7.72 6.44016 7.77Z" fill="#ffffff"/>
          <path d="M6.55109 12.8506C6.55109 13.8206 6.76109 14.7406 7.14109 15.5706C5.73109 15.7206 4.26109 15.4206 3.18109 14.7106C1.60109 13.6606 1.60109 11.9506 3.18109 10.9006C4.25109 10.1806 5.76109 9.89059 7.18109 10.0506C6.77109 10.8906 6.55109 11.8406 6.55109 12.8506Z" fill="#ffffff"/>
          <path d="M12.1208 15.87C12.0408 15.86 11.9508 15.86 11.8608 15.87C10.0208 15.81 8.55078 14.3 8.55078 12.44C8.56078 10.54 10.0908 9 12.0008 9C13.9008 9 15.4408 10.54 15.4408 12.44C15.4308 14.3 13.9708 15.81 12.1208 15.87Z" fill="#ffffff"/>
          <path d="M8.87078 17.9406C7.36078 18.9506 7.36078 20.6106 8.87078 21.6106C10.5908 22.7606 13.4108 22.7606 15.1308 21.6106C16.6408 20.6006 16.6408 18.9406 15.1308 17.9406C13.4208 16.7906 10.6008 16.7906 8.87078 17.9406Z" fill="#ffffff"/>
        </svg>`,

        ecommerce: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <style>.cls-1{fill:#ffffff;}</style>
          <path class="cls-1" d="M59.74,22l-8-14A2,2,0,0,0,50,7H14a2,2,0,0,0-1.74,1l-8,14A2,2,0,0,0,6,25H9V51a6,6,0,0,0,6,6H49a6,6,0,0,0,6-6V25h3a2,2,0,0,0,1.74-3ZM15.16,11H48.84l5.71,10H9.45ZM51,51a2,2,0,0,1-2,2H15a2,2,0,0,1-2-2V25H51Z"></path>
          <path class="cls-1" d="M22,46H42a2,2,0,0,0,2-2V33a2,2,0,0,0-2-2H22a2,2,0,0,0-2,2V44A2,2,0,0,0,22,46Zm2-11H40v7H24Z"></path>
        </svg>`,

        stock: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <style>.cls-1{fill:#ffffff;}</style>
          <path class="cls-1" d="M49.33,21H46V18a6,6,0,0,0-6-6H8a6,6,0,0,0-6,6V42a6,6,0,0,0,6,6h2.68a7,7,0,1,0,12.64,0H37.68a7,7,0,1,0,12.64,0H56a6,6,0,0,0,6-6V33C62,26.38,56.32,21,49.33,21ZM6,42V18a2,2,0,0,1,2-2H40a2,2,0,0,1,2,2V44H8A2,2,0,0,1,6,42Zm14,9a3,3,0,1,1-3-3A3,3,0,0,1,20,51Zm27,0a3,3,0,1,1-3-3A3,3,0,0,1,47,51Zm11-9a2,2,0,0,1-2,2H46V25h3.33C54.11,25,58,28.59,58,33Z"></path>
        </svg>`,
      },
      syncUser() {
    try {
      const userData = JSON.parse(localStorage.getItem("user"));

      console.log("USER DATA:", userData);
      console.log("AVATAR FROM USER:", userData?.avatar);
      if (userData) {
        this.userRole = userData.role;
        // ดึงจากฟิลด์ employeeName ตาม Schema ของคุณ
        this.userName = userData.employeeName || userData.username || "Employee";
        this.userAvatar = userData.avatar || '';
      }
      console.log("userAvatar in state:", this.userAvatar);
      console.log("fullAvatarUrl:", this.fullAvatarUrl);
    } catch (error) {
      console.error("Error parsing user data:", error);
    }
  },
    };
  },
  mounted() {
  // 1. เช็ค Token
  const token = localStorage.getItem("token");
  if (!token) {
    this.$router.push("/");
    return;
  }

  // 2. sync user ครั้งแรก
  this.syncUser();

  // 3. ฟัง event จาก ProfileSettings
  window.addEventListener("user-updated", this.syncUser);
},

beforeUnmount() {
  window.removeEventListener("user-updated", this.syncUser);
},

  computed: {
  // ===== ROLE CHECK =====
  isOwner() {
    return this.userRole === "owner";
  },

  isEmployee() {
    return this.userRole === "employee";
  },

  // ===== PERMISSION =====
  canseeDashboard() {
    return this.isOwner;
  },

  canManageEmployee() {
    return this.isOwner;
  },

  canCreateProduct() {
    return this.isOwner || this.isEmployee;
  },

  canSeeProduct() {
    return this.isOwner || this.isEmployee;
  },

  canSeeStock() {
    return this.isOwner || this.isEmployee;
  },

  canManageStock() {
    return this.isOwner
  },

  canViewRequestPage() {
    return this.isOwner;
  },
    pageTitle() {
      return this.$route.meta.title || "Dashboard";
    },
    breadcrumb() {
      return this.$route.meta.breadcrumb || [];
    },
    fullAvatarUrl() {
    return this.userAvatar
      ? `${BASE_URL}${this.userAvatar}`
      : '';
  },
  },
  methods: {
    toggleSidebar() {
      this.isCollapsed = !this.isCollapsed;
    },
    // ===== profile menu =====
    toggleProfileMenu() {
      this.showProfileMenu = !this.showProfileMenu;
    },

    goToSettings() {
  this.showProfileMenu = false;
  this.$router.push('/main/settings/profileSetting');
  },

    logout() {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.showProfileMenu = false;
      this.$router.push("/");
      this.showProfileMenu = false;
      this.$router.push("/");
    },
    toggleEmployee() {
      this.openEmployee = !this.openEmployee;
    },
    toggleEcommerce() {
      this.openEcommerce = !this.openEcommerce;
    },
    toggleProduct() {
      this.openProduct = !this.openProduct;
    },
    toggleOrder() {
      this.openOrder = !this.openOrder;
    },
    toggleStock() {
      this.openStock = !this.openStock;
    },
    toggleRequest() {
      this.openRequest = !this.openRequest;
    },
  },
};
</script>

<style scoped>
/* Layout พื้นหลัง */
.main-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0f1326;
  color: #e4e7f5;
  font-family: "Inter", sans-serif;
}

/* ---------------- TOPBAR ---------------- */
.topbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 18px;
  backdrop-filter: blur(12px);
  background: rgba(17, 20, 40, 0.7);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  z-index: 100;
}

.burger {
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
}

.burger span {
  width: 18px;
  height: 2px;
  background: #d3d8f6;
  border-radius: 4px;
  transition: 0.2s;
}

.topbar-title {
  font-weight: 600;
  margin-left: 8px;
  font-size: 15px;
}

.topbar-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 14px;
}

.search {
  padding: 6px 14px;
  font-size: 13px;
  background: rgba(255, 255, 255, 0.08);
  border: none;
  border-radius: 8px;
  color: #fff;
  outline: none;
  transition: 0.2s;
}

.search::placeholder {
  color: #8b92b7;
}

.search:focus {
  background: rgba(255, 255, 255, 0.16);
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 999px;
  border: none;
  background: #1f2237;
  color: #e5e7ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
  cursor: pointer;
}
/* กล่องเมนู */
.profile-menu {
  position: absolute;
  right: 0;
  top: 40px;
  min-width: 140px;
  background: #0f172a;
  border-radius: 10px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
  padding: 6px 0;
  z-index: 20;
}

.profile-item {
  width: 100%;
  padding: 8px 14px;
  border: none;
  background: transparent;
  color: #e5e7ff;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease;
}

.profile-item:hover {
  background: rgba(148, 163, 184, 0.25);
}

.profile-item.logout {
  color: #fecaca;
}
.profile-item.logout:hover {
  background: rgba(248, 113, 113, 0.2);
}
.profile-wrapper {
  position: relative;
}

/* ---------------- BODY ---------------- */
.body {
  flex: 1;
  display: flex;
  padding-top: 56px;
  min-height: 0;
}

/* ---------------- SIDEBAR ---------------- */
.sidebar {
  width: 240px;
  min-height: calc(100vh - 56px - 40px);
  margin: 20px 12px;
  padding: 20px 12px;
  background: linear-gradient(200deg, #1e88e5, #005bea);
  transition: width 0.3s ease;
  display: flex;
  flex-direction: column;
  border-radius: 5px;
}

/* พับ sidebar */
.sidebar.collapsed {
  width: 75px;
}

/* ซ่อนทุกข้อความ/submenu เวลา collapsed */
.sidebar.collapsed .label,
.sidebar.collapsed .chevron,
.sidebar.collapsed .submenu,
.sidebar.collapsed .submenu-inner {
  display: none;
}

/* โครงเมนูหลัก */
.nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.nav-group {
  margin-top: 4px;
}

/* ปุ่มเมนูหลัก */
.nav-item {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: none;
  background: transparent;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: flex-start; /* ให้ icon + text ชิดซ้าย */
  gap: 8px; /* เว้นระยะ icon กับ label นิดนึง */
  cursor: pointer;
  font-size: 14px;
  transition: background 0.18s ease, transform 0.08s ease;
  text-decoration: none;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.18);
}

.nav-item:active {
  transform: translateY(1px);
}

/* label */
.label {
  font-weight: 500;
}

/* ลูกศร */
.chevron {
  font-size: 10px;
  opacity: 0.75;
  transition: transform 0.18s ease;
  margin-left: auto; /* ดันลูกศรไปชิดขวา */
}

.chevron.open {
  transform: rotate(180deg);
}

/* ชั้นแรกของ submenu */
.submenu {
  margin-top: 4px;
  margin-left: 8px;
  border-left: 1px solid rgba(255, 255, 255, 0.3);
  padding-left: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* กลุ่มที่มี submenu ชั้นใน (Product / Order) */
.submenu-group {
  margin-top: 2px;
}

/* ปุ่ม parent ของ Product / Order */
.submenu-parent {
  width: 100%;
  padding: 6px 4px;
  border: none;
  background: transparent;
  color: #f5f7ff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  cursor: pointer;
}

/* ชั้นในสุด (New Product / Edit Product / ... ) */
.submenu-inner {
  margin-top: 2px;
  margin-left: 10px;
  border-left: 1px dashed rgba(255, 255, 255, 0.35);
  padding-left: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

/* ปุ่ม submenu leaf */
.submenu-item {
  border: none;
  background: transparent;
  color: #e8ebff;
  text-align: left;
  padding: 4px 0;
  font-size: 13px;
  cursor: pointer;
  opacity: 0.9;
  transition: opacity 0.15s ease, transform 0.08s ease;
  text-decoration: none;
}

.submenu-item:hover {
  opacity: 1;
}

.submenu-item:active {
  transform: translateY(1px);
}

/* animation เวลาเปิด/ปิด submenu */
.submenu-enter-active,
.submenu-leave-active,
.submenu-inner-enter-active,
.submenu-inner-leave-active {
  transition: all 0.15s ease;
}

.submenu-enter-from,
.submenu-leave-to,
.submenu-inner-enter-from,
.submenu-inner-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
/* ไอคอนหลักใน sidebar */
.icon {
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* ทำให้ SVG ที่ฝังด้วย v-html ปรับขนาดพอดี */
.svg-icon svg {
  width: 20px;
  height: 20px;
  display: block;
}

/* ถ้าอยากให้ active เน้นกว่านิดหน่อย */
.nav-item.active {
  background: rgba(255, 255, 255, 0.25);
}

/* ---------------- MAIN CONTENT ---------------- */
.content {
  flex: 1;
  padding: 26px;
  overflow-y: auto;
  background: #0f1326;
}

/* Page header */
.page-header {
  margin-bottom: 20px;
}

.breadcrumb {
  font-size: 13px;
  color: #9ca3c9;
  margin-bottom: 4px;
}

.breadcrumb-item {
  display: inline-block;
}

.breadcrumb-sep {
  margin: 0 4px;
  opacity: 0.7;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  padding: 0;
  background: #4f46e5;
  color: white;
  font-weight: bold;
  border: none;
  cursor: pointer;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

</style>