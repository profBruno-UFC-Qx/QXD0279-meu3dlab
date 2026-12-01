import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import MainLayout from "@/layouts/MainLayout.vue";
import Home from "@/pages/Home.vue";
import PrinterList from "@/pages/PrinterList.vue";
import PrinterDetail from "@/pages/PrinterDetail.vue";
import Login from "@/pages/Login.vue";
import Register from "@/pages/Register.vue";
import NotFound from "@/pages/NotFound.vue";
import Profile from "@/pages/me/Profile.vue";
import PrinterForm from "@/pages/me/PrinterForm.vue";
import PrinterJobs from "@/pages/me/PrinterJobs.vue";
import MyPrintJobs from "@/pages/me/MyPrintJobs.vue";
import Dashboard from "@/pages/admin/Dashboard.vue";
import UserList from "@/pages/admin/UserList.vue";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    component: MainLayout,
    children: [
      { path: "", name: "home", component: Home },
      { path: "printers", name: "printers", component: PrinterList },
      {
        path: "printers/:id",
        name: "printer-detail",
        component: PrinterDetail,
      },
      {
        path: "me",
        meta: { requiresAuth: true },
        children: [
          { path: "", name: "profile", component: Profile },
          // Old "my printers" page, now part of the profile.
          {
            path: "printers",
            name: "my-printers",
            redirect: { name: "profile" },
          },
          { path: "printers/new", name: "printer-new", component: PrinterForm },
          {
            path: "printers/:id/edit",
            name: "printer-edit",
            component: PrinterForm,
          },
          {
            path: "printers/:id/jobs",
            name: "printer-jobs",
            component: PrinterJobs,
          },
          { path: "jobs", name: "my-jobs", component: MyPrintJobs },
        ],
      },
      {
        path: "admin",
        meta: { requiresAuth: true, requiresAdmin: true },
        children: [
          { path: "", name: "admin", component: Dashboard },
          { path: "users", name: "admin-users", component: UserList },
        ],
      },
      { path: "login", name: "login", component: Login },
      { path: "register", name: "register", component: Register },
      { path: "notFound", name: "not-found", component: NotFound },
      { path: ":pathMatch(.*)*", name: "catch-all", component: NotFound },
    ],
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth && !to.meta.requiresAdmin) return;

  const authStore = useAuthStore();
  await authStore.fetchMe();

  if (!authStore.isAuthenticated) {
    return { name: "login", query: { redirect: to.fullPath } };
  }

  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return { name: "home" };
  }
});
