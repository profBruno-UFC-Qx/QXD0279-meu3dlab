<script setup lang="ts">
import { useT } from "@/i18n";
import AdminUsersTable from "@/components/AdminUsersTable.vue";
import DashboardStats from "@/components/DashboardStats.vue";

const t = useT();
</script>

<template>
  <h1 class="text-h5 q-mt-none q-mb-md">{{ t("pages.adminDashboard") }}</h1>
  <DashboardStats class="q-mb-lg" />
  <AdminUsersTable />
</template>
