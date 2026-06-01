import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from './components/LoginPage.vue'
import MainLayout from './components/MainLayout.vue'

// Employee
import CreateEmployeePage from './views/Employee/CreateEmployee.vue';
import ManageEmployeePage from './views/Employee/ManageEmployee.vue';
import EmployeeSettingPage from './views/Employee/EmployeeSetting.vue';
// Products
import NewProductsPage from './views/Ecommerce/Products/NewProducts.vue';
import ProductsListPage from './views/Ecommerce/Products/ProductsList.vue';
import EditProductsPage from './views/Ecommerce/Products/EditProducts.vue';

//stock
import StockOverview from './views/Stock/StockOverview.vue';
import StockIn from './views/Stock/StockIn.vue';
import StockHistory from './views/Stock/StockHistory.vue';
import StockOut from './views/Stock/StockOut.vue';
import StockAdjustment from './views/Stock/StockAdjustment.vue';

//request
import Request from './views/Request/RequestPage.vue';
import RequestHistory from './views/Request/RequestHistory.vue';
import DashboardPage from './components/DashboardPage.vue'

//setting
import ProfileSettings from './views/Settings/ProfileSettings.vue';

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
                name: 'Dashboard',
                component: DashboardPage,
                meta: {
                    title: 'แดชบอร์ด',
                    breadcrumb: ['แดชบอร์ด']
                }
            },
            { // Path หัวข้อใหญ่ ที่ต้องการ
                path: 'employee',
                // children แยกไป path ย่อยของ path นั้นๆ
                children: [
                    {
                        path: 'manage',
                        name: 'ManagelistEmployee',
                        component: ManageEmployeePage,
                        meta: {
                            title: 'จัดการพนักงาน',
                            breadcrumb: ['พนักงาน', 'จัดการพนักงาน']
                        }
                    },
                    {
                        path: 'create',
                        name: 'CreateEmployee',
                        component: CreateEmployeePage,
                        meta: {
                            title: 'เพิ่มพนักงาน',
                            breadcrumb: ['พนักงาน', 'เพิ่มพนักงาน']
                        }
                    },
                    {
                        path: 'view/:employeeCode',               
                        name: 'ViewEmployee',
                        component: () => import('./views/Employee/ViewEmployee.vue'),
                        meta: {
                            title: 'รายชื่อพนักงาน',
                            breadcrumb: ['พนักงาน', 'จัดการพนักงาน', 'ดูรายชื่อพนักงาน']
                        }
                        },
                        {
                        path: 'edit/:employeeCode',               
                        name: 'EditEmployee',
                        component: () => import('./views/Employee/EditEmployee.vue'),
                        meta: {
                            title: 'แก้ไขรายละเอียดพนักงาย',
                            breadcrumb: ['พนักงาน', 'จัดการพนักงาน', 'แก้ไขรายละเอียดพนักงาย']
                        }
                    },
                    {
                        path: 'setting',
                        name: 'EmployeeSetting',
                        component: EmployeeSettingPage,
                        meta: {
                            title: 'แผนก & ตำแหน่ง',
                            breadcrumb: ['พนักงาน', 'แผนก & ตำแหน่ง']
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
                            title: 'เพิ่มอะไหล่ใหม่',
                            breadcrumb: ['อะไหล่', 'เพิ่มอะไหล่ใหม่']
                        }
                    },
                    {
                        path: 'productslist',
                        name: 'ProductsList',
                        component: ProductsListPage,
                        meta: {
                            title: 'รายชื่ออะไหล่',
                            breadcrumb: ['อะไหล่', 'รายชื่ออะไหล่']
                        },
                        children: [
                            {
                                path: 'editproducts',
                                name: 'Edit Products',
                                component: EditProductsPage,
                                meta: {
                                    title: 'แก้ไขรายละเอียดอะไหล่',
                                    breadcrumb: ['อะไหล่', 'แก้ไขรายละเอียดอะไหล่']
                                }
                            },
                        ]
                    },

                ]
            },
            {
                path: 'stock',
                children: [
                    {
                        path: 'stock-overview',
                        name: 'stock-overview',
                        component: StockOverview,
                        meta: {
                            title: 'ภาพรวมคลังอะไหล่',
                            breadcrumb: ['คลังอะไหล่', 'ภาพรวมคลังอะไหล่']
                        }
                    },
                    {
                        path: 'stock-in',
                        name: 'stock-in',
                        component: StockIn,
                        meta: {
                            title: 'เพิ่มอะไหล่',
                            breadcrumb: ['คลังอะไหล่', 'เพิ่มอะไหล่']
                        }
                    },
                    {
                        path: 'stock-out',
                        name: 'stock-out',
                        component: StockOut,
                        meta: {
                            title: 'เบิกอะไหล่',
                            breadcrumb: ['คลังอะไหล่', 'เบิกอะไหล่']
                        }
                    },
                    {
                        path: 'stock-history',
                        name: 'stock-history',
                        component: StockHistory,
                        meta: {
                            title: 'ประวัติการเคลื่อนไหวคลังอะไหล่',
                            breadcrumb: ['คลังอะไหล่', 'ประวัติการเคลื่อนไหวคลังอะไหล่']
                        }
                    },
                    {
                        path: 'stock-adjustment',
                        name: 'stock-adjustment',
                        component: StockAdjustment,
                        meta: {
                            title: 'ปรับดุลคลังอะไหล่',
                            breadcrumb: ['คลังอะไหล่', 'ปรับดุลคลังอะไหล่']
                        }
                    },
                ]
            },
            {
                path: 'request',
                children: [
                    {
                    path: '',
                    name: 'Request',
                    component: Request,
                    meta: {
                        title: 'คำร้องขอ',
                        breadcrumb: ['คำร้องขอ']
                    }
                    },
                    {
                    path: 'history',
                    name: 'RequestHistory',
                    component: RequestHistory,
                    meta: {
                        title: 'ประวัติคำร้องขอ',
                        breadcrumb: ['คำร้องขอ', 'ประวัติคำร้องขอ']
                    }
                    },
                ]
            },
            {
                path: 'settings',
                children:[
                    {
                        path: 'profilesetting',
                        name: 'profilesetting',
                        component: ProfileSettings,
                        meta: {
                            title: 'แก้ไขโปรไฟล์',
                            breadcrumb: ['การตั้งค่า', 'โปรไฟล์']
                        }
                    }
                ]
            }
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
