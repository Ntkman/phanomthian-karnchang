import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from './components/LoginPage.vue'
import MainLayout from './components/MainLayout.vue'

// Employee
import CreateEmployeePage from './views/Employee/CreateEmployee.vue';
import ManageEmplyeePage from './views/Employee/ManageEmployee.vue';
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
                    title: 'Dashboard',
                    breadcrumb: ['Dashboard']
                }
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
                    },
                    {
                        path: 'view/:employeeCode',               
                        name: 'ViewEmployee',
                        component: () => import('./views/Employee/ViewEmployee.vue'),
                        meta: {
                            title: 'View Employee',
                            breadcrumb: ['Employee', 'Manage Employee', 'View']
                        }
                        },
                        {
                        path: 'edit/:employeeCode',               
                        name: 'EditEmployee',
                        component: () => import('./views/Employee/EditEmployee.vue'),
                        meta: {
                            title: 'Edit Employee',
                            breadcrumb: ['Employee', 'Manage Employee', 'Edit']
                        }
                    },
                    {
                        path: 'setting',
                        name: 'EmployeeSetting',
                        component: EmployeeSettingPage,
                        meta: {
                            title: 'Employee Setting',
                            breadcrumb: ['Employee', 'Division & Position']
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
                        },
                        children: [
                            {
                                path: 'editproducts',
                                name: 'Edit Products',
                                component: EditProductsPage,
                                meta: {
                                    title: 'EditProducts',
                                    breadcrumb: ['product', 'Edit Products']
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
                            title: 'Stock Overview',
                            breadcrumb: ['stock', 'Stock Overview']
                        }
                    },
                    {
                        path: 'stock-in',
                        name: 'stock-in',
                        component: StockIn,
                        meta: {
                            title: 'Stock In',
                            breadcrumb: ['stock', 'Stock In']
                        }
                    },
                    {
                        path: 'stock-out',
                        name: 'stock-out',
                        component: StockOut,
                        meta: {
                            title: 'Stock Out',
                            breadcrumb: ['stock', 'Stock Out']
                        }
                    },
                    {
                        path: 'stock-history',
                        name: 'stock-history',
                        component: StockHistory,
                        meta: {
                            title: 'Stock History',
                            breadcrumb: ['stock', 'Stock History']
                        }
                    },
                    {
                        path: 'stock-adjustment',
                        name: 'stock-adjustment',
                        component: StockAdjustment,
                        meta: {
                            title: 'Stock Adjustment',
                            breadcrumb: ['stock', 'Stock-Adjustment']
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
                        title: 'Request',
                        breadcrumb: ['Request']
                    }
                    },
                    {
                    path: 'history',
                    name: 'RequestHistory',
                    component: RequestHistory,
                    meta: {
                        title: 'Request History',
                        breadcrumb: ['Request', 'History']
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
                            title: 'profileSetting',
                            breadcrumb: ['Settings', 'Profile']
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
