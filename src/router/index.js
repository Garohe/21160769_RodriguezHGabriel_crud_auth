import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import HomeView from '../views/HomeView.vue'

// meta.publica: no pide sesión
// meta.roles: roles que pueden entrar (los mismos que exige el backend)
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { publica: true },
    },
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/roles',
      name: 'roles',
      component: () => import('../views/RolesView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/usuarios',
      name: 'usuarios',
      component: () => import('../views/UsuariosView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/empleados',
      name: 'empleados',
      component: () => import('../views/EmpleadosView.vue'),
      meta: { roles: ['admin', 'manager'] },
    },
    {
      path: '/sin-permiso',
      name: 'sin-permiso',
      component: () => import('../views/SinPermisoView.vue'),
    },
  ],
})

// Protección de rutas
router.beforeEach((to) => {
  const auth = useAuthStore()

  if (!to.meta.publica && !auth.autenticado) {
    auth.cerrarSesion()
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.autenticado) {
    return { name: 'home' }
  }
  if (to.meta.roles && !auth.tieneRol(...to.meta.roles)) {
    return { name: 'sin-permiso' }
  }
})

export default router
