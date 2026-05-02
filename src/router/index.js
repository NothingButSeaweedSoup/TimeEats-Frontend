import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { autoValidateToken } from '../utils/tokenValidator'

const routes = [
    {
        path: '/',
        redirect: '/login'
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/auth/Login.vue'),
        meta: { requiresAuth: false }
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('../views/auth/Register.vue'),
        meta: { requiresAuth: false }
    },
    {
        path: '/create-shop',
        name: 'CreateShop',
        component: () => import('../views/shop/CreateShop.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/add-shop',
        name: 'AddShop',
        component: () => import('../views/auth/AddShop.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: { requiresAuth: true },
        children: [
            {
                path: '',
                name: 'DashboardHome',
                component: () => import('../views/dashboard/Home.vue')
            },
            {
                path: 'shop-info',
                name: 'DashboardShopInfo',
                component: () => import('../views/dashboard/ShopInfo.vue')
            },
            {
                path: 'shop-info-update',
                name: 'DashboardShopInfoUpdate',
                component: () => import('../views/dashboard/ShopInfoUpdate.vue'),
                meta: { requiresOwner: true }
            },
            {
                path: 'employee-management',
                name: 'DashboardEmployeeManagement',
                component: () => import('../views/dashboard/EmployeeManagement.vue'),
                meta: { requiresOwner: true }
            },
            {
                path: 'shop-delete',
                name: 'DashboardShopDelete',
                component: () => import('../views/dashboard/ShopDelete.vue'),
                meta: { requiresOwner: true }
            },
            {
                path: 'add-product',
                name: 'DashboardAddProduct',
                component: () => import('../views/dashboard/AddProduct.vue'),
                meta: { requiresOwner: true }
            },
            {
                path: 'products',
                name: 'DashboardProducts',
                component: () => import('../views/dashboard/ProductManagement.vue')
            },
            {
                path: 'suppliers',
                name: 'DashboardSuppliers',
                component: () => import('../views/dashboard/Suppliers.vue')
            },
            {
                path: 'goods-supply',
                name: 'DashboardGoodsSupply',
                component: () => import('../views/dashboard/GoodsSupply.vue')
            },
            {
                path: 'procurement-records',
                name: 'DashboardProcurementRecords',
                component: () => import('../views/dashboard/ProcurementRecords.vue')
            },
            {
                path: 'daily-sales-record',
                name: 'DashboardDailySalesRecord',
                component: () => import('../views/dashboard/DailySalesRecord.vue')
            },
            {
                path: 'daily-sales-history',
                name: 'DashboardDailySalesHistory',
                component: () => import('../views/dashboard/DailySalesHistory.vue')
            },
            {
                path: 'daily-sales-list',
                name: 'DashboardDailySalesList',
                component: () => import('../views/dashboard/DailySalesList.vue')
            },
            {
                path: 'monthly-expense-record',
                name: 'DashboardMonthlyExpenseRecord',
                component: () => import('../views/dashboard/MonthlyExpenseRecord.vue')
            },
            {
                path: 'monthly-expense-history',
                name: 'DashboardMonthlyExpenseHistory',
                component: () => import('../views/dashboard/MonthlyExpenseHistory.vue')
            },
            {
                path: 'monthly-expense-list',
                name: 'DashboardMonthlyExpenseList',
                component: () => import('../views/dashboard/MonthlyExpenseList.vue')
            },
            {
                path: 'data-analysis',
                name: 'DashboardDataAnalysis',
                component: () => import('../views/dashboard/DataAnalysis.vue')
            },
            {
                path: 'smart-assistant',
                name: 'DashboardSmartAssistant',
                component: () => import('../views/dashboard/SmartAssistant.vue')
            },
            {
                path: 'data-visualization',
                name: 'DashboardDataVisualization',
                component: () => import('../views/dashboard/DataVisualization.vue')
            },
            {
                path: 'knowledge-base',
                name: 'DashboardKnowledgeBase',
                component: () => import('../views/dashboard/KnowledgeBase.vue')
            },
            {
                path: 'breakeven-analysis',
                name: 'DashboardBreakevenAnalysis',
                component: () => import('../views/dashboard/BreakevenAnalysis.vue')
            },
            {
                path: 'export-products',
                name: 'DashboardExportProducts',
                component: () => import('../views/dashboard/ExportProducts.vue')
            },
            {
                path: 'export-suppliers',
                name: 'DashboardExportSuppliers',
                component: () => import('../views/dashboard/ExportSuppliers.vue')
            },
            {
                path: 'export-goods',
                name: 'DashboardExportGoods',
                component: () => import('../views/dashboard/ExportGoods.vue')
            },
            {
                path: 'export-procurement',
                name: 'DashboardExportProcurement',
                component: () => import('../views/dashboard/ExportProcurement.vue')
            },
            {
                path: 'export-daily-sales',
                name: 'DashboardExportDailySales',
                component: () => import('../views/dashboard/ExportDailySales.vue')
            },
            {
                path: 'export-monthly-expense',
                name: 'DashboardExportMonthlyExpense',
                component: () => import('../views/dashboard/ExportMonthlyExpense.vue')
            },
            {
                path: 'data-export-chart',
                name: 'DashboardDataExportChart',
                component: () => import('../views/dashboard/DataExportChart.vue')
            },
            {
                path: 'account-profile',
                name: 'DashboardAccountProfile',
                component: () => import('../views/dashboard/AccountProfile.vue')
            },
            {
                path: 'account-password',
                name: 'DashboardAccountPassword',
                component: () => import('../views/dashboard/AccountPassword.vue')
            },
            {
                path: 'account-leave-shop',
                name: 'DashboardAccountLeaveShop',
                component: () => import('../views/dashboard/AccountLeaveShop.vue')
            },
            {
                path: 'operation-log',
                name: 'DashboardOperationLog',
                component: () => import('../views/dashboard/OperationLog.vue')
            }
        ]
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()

    // 页面加载时恢复认证状态
    if (!authStore.isAuthenticated) {
        authStore.loadUserFromStorage()
    }

    // 自动验证Token有效性（如果已登录）
    if (authStore.isAuthenticated) {
        const isValid = autoValidateToken()
        // 如果Token无效，autoValidateToken会自动logout并跳转到登录页
        if (!isValid) {
            // Token已失效，停止后续路由逻辑
            return
        }
    }

    // 检查路由是否需要认证
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        // 需要认证但未登录，重定向到登录页
        next('/login')
    } else if (to.meta.requiresOwner && !authStore.isOwner) {
        // 需要店主权限但不是店主，重定向到仪表板
        next('/dashboard')
    } else if ((to.path === '/login' || to.path === '/register') && authStore.isAuthenticated) {
        // 已登录用户访问登录/注册页，根据用户状态重定向
        if (authStore.user?.shopId) {
            // 已有店铺，跳转到仪表板
            next('/dashboard')
        } else if (authStore.isOwner) {
            // 店主无店铺，跳转到创建商铺页
            next('/create-shop')
        } else {
            // 员工无店铺，跳转到添加商铺页
            next('/add-shop')
        }
    } else if (to.path === '/create-shop' && !authStore.isOwner) {
        // 非店主访问创建商铺页，重定向到添加商铺页
        next('/add-shop')
    } else if (to.path === '/create-shop' && authStore.user?.shopId) {
        // 已有店铺的店主访问创建商铺页，重定向到仪表板
        next('/dashboard')
    } else if (to.path === '/add-shop' && authStore.isOwner) {
        // 店主访问添加商铺页，重定向到创建商铺页
        next('/create-shop')
    } else if (to.path === '/add-shop' && authStore.user?.shopId) {
        // 已有店铺的用户访问添加商铺页，重定向到仪表板
        next('/dashboard')
    } else if (to.path === '/dashboard' && authStore.isAuthenticated && !authStore.user?.shopId) {
        // 已登录但无店铺的用户访问仪表板
        if (authStore.isOwner) {
            // 店主重定向到创建商铺页
            next('/create-shop')
        } else {
            // 员工重定向到添加商铺页
            next('/add-shop')
        }
    } else {
        next()
    }
})

export default router