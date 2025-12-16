  import { createRouter, createWebHistory } from 'vue-router'
  import LoginPage from './components/LoginPage.vue'
  import MainLayout from './components/MainLayout.vue'
  // import หน้าที่ต้องการเอามาใส่
  // Employee
  import CreateEmployeePage from './views/Employee/CreateEmployee.vue';
  import ManageEmplyeePage from './views/Employee/ManageEmployee.vue';

  // Products
  import NewProductsPage from './views/Ecommerce/Products/NewProducts.vue';
  import ProductsListPage from './views/Ecommerce/Products/ProductsList.vue';

  const routes = [
    { 
        path: '/', 
        name: 'Login',
        component: LoginPage 
    },
    { 
        path: '/main', 
        name: 'Main',
        component: MainLayout,
        children: [
            {
                path: '',
                name: 'Dashboard' ,
                redirect: { name: 'Main' }
            },
            { // Path หัวข้อใหญ่ ที่ต้องการ
                path: 'employee',
                // children แยกไป path ย่อยของ path นั้นๆ
                children: [
                    {
                        path: 'manage', 
                        name: 'ManagelistEmployee',
                        component: ManageEmplyeePage,
                        meta: {
                            title: 'Manage Employee',
                            breadcrumb: ['Employee', 'Manage Employee']
                        }
                    },
                    {
                        path: 'create', 
                        name: 'CreateEmployee',
                        component: CreateEmployeePage,
                        meta: {
                            title: 'Create Employee',
                            breadcrumb: ['Employee', 'Create Employee']
                        }
                    }
                ]
            },
            {
                path: 'product',
                children: [
                    {
                        path: 'newproduct',
                        name: 'NewProducts',
                        component: NewProductsPage,
                        meta: {
                            title: 'New Products',
                            breadcrumb: ['product', 'New Products']
                        }
                    },
                    {
                        path: 'productslist',
                        name: 'ProductsList',
                        component: ProductsListPage,
                        meta: {
                            title: 'Products List',
                            breadcrumb: ['product', 'Products List']
                        }
                    },
                ]
            },
        ]
    },
];

  const router = createRouter({
  history: createWebHistory(),
  routes
  })

  // 🔐 Navigation Guard (ปรับให้เช็คเส้นทางที่เป็น main/...)
  router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token")

  // ตรวจสอบว่าเส้นทางที่ต้องการเข้าต้องมีการ Login หรือไม่
    // เช็คว่าเส้นทางนั้นอยู่ภายใต้ /main หรือไม่
  const requiresAuth = to.path.startsWith('/main'); 

  if (requiresAuth && !token) {
    // ถ้าเข้าหน้าภายใต้ /main และไม่มี token
    next({ path: '/' })
  } 
  else if (to.path === '/' && token) {
    // ถ้า login แล้ว แต่พยายามกลับไปหน้า login
    next({ name: 'Dashboard' }) // ส่งไปที่หน้า Dashboard
  }
  else {
    next()
  }
  })

  export default router
