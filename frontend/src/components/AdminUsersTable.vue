<script setup lang="ts">
import { computed, onBeforeMount, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { QTableColumn } from "quasar";
import {
  onBeforeRouteUpdate,
  useRoute,
  useRouter,
  type LocationQuery,
} from "vue-router";
import { useT } from "@/i18n";
import { UserService } from "@/api/UserService";
import type { Role, UserListItem } from "@/types";
import { formatDate } from "@/utils/format";
import Alert from "@/components/Alert.vue";
import UserPrintersDialog from "@/components/UserPrintersDialog.vue";

const t = useT();
const { locale } = useI18n();
const route = useRoute();
const router = useRouter();
const users = ref<UserListItem[]>([]);
const total = ref(0);
const pageSize = ref(1);
const page = ref(1);
const loading = ref(true);
const error = ref<string | null>(null);
const selectedUser = ref<UserListItem | null>(null);
const dialogOpen = ref(false);

const pageCount = computed(() =>
  Math.max(1, Math.ceil(total.value / pageSize.value)),
);

const columns = computed<QTableColumn<UserListItem>[]>(() => [
  {
    name: "username",
    label: t("admin.users.columns.username"),
    field: "username",
    align: "left",
  },
  {
    name: "email",
    label: t("admin.users.columns.email"),
    field: "email",
    align: "left",
  },
  {
    name: "role",
    label: t("admin.users.columns.role"),
    field: "role",
    align: "center",
  },
  {
    name: "createdAt",
    label: t("admin.users.columns.createdAt"),
    field: "createdAt",
    align: "left",
    format: (iso: string) => formatDate(iso, locale.value),
  },
  {
    name: "printersCount",
    label: t("admin.users.columns.printers"),
    field: "printersCount",
    align: "center",
  },
  {
    name: "actions",
    label: t("admin.users.columns.actions"),
    field: "id",
    align: "right",
  },
]);

function parsePage(query: LocationQuery): number {
  const value = Number(query.page);
  return Number.isInteger(value) && value > 1 ? value : 1;
}

async function loadUsers(target: number) {
  loading.value = true;
  error.value = null;
  try {
    const result = await UserService.findAll(target);
    users.value = result.data;
    total.value = result.total;
    pageSize.value = result.pageSize;
    page.value = result.page;
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    loading.value = false;
  }
}

function goToPage(target: number) {
  router.push({
    query: { ...route.query, page: target > 1 ? target : undefined },
  });
}

function roleLabel(role: Role): string {
  return t(`profile.roles.${role}`);
}

function showPrinters(user: UserListItem) {
  selectedUser.value = user;
  dialogOpen.value = true;
}

onBeforeMount(() => loadUsers(parsePage(route.query)));
onBeforeRouteUpdate((to) => loadUsers(parsePage(to.query)));
</script>

<template>
  <h2 class="text-h6 q-mt-none q-mb-md">{{ t("admin.users.title") }}</h2>

  <Alert
    v-if="error"
    :message="error"
    class="q-mb-md"
    @dismiss="error = null"
  />

  <q-table
    flat
    bordered
    row-key="id"
    :rows="users"
    :columns="columns"
    :loading="loading"
    :pagination="{ rowsPerPage: 0 }"
    hide-pagination
    :no-data-label="t('admin.users.empty')"
    :loading-label="t('common.loading')"
    :aria-label="t('admin.users.title')"
  >
    <template #body-cell-role="props">
      <q-td :props="props">
        <q-badge
          :color="props.row.role === 'admin' ? 'deep-purple' : 'primary'"
          :label="roleLabel(props.row.role)"
        />
      </q-td>
    </template>

    <template #body-cell-actions="props">
      <q-td :props="props">
        <q-btn
          flat
          round
          dense
          icon="print"
          :aria-label="t('admin.users.viewPrinters')"
          @click="showPrinters(props.row)"
        >
          <q-tooltip>{{ t("admin.users.viewPrinters") }}</q-tooltip>
        </q-btn>
      </q-td>
    </template>
  </q-table>

  <div v-if="pageCount > 1" class="flex flex-center q-mt-md">
    <q-pagination
      :model-value="page"
      :max="pageCount"
      direction-links
      boundary-links
      @update:model-value="goToPage"
    />
  </div>

  <UserPrintersDialog v-model="dialogOpen" :user="selectedUser" />
</template>
