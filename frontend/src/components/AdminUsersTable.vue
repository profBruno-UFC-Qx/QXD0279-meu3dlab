<script setup lang="ts">
import { computed, onBeforeMount, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { QTableColumn } from "quasar";
import { onBeforeRouteUpdate, useRoute, useRouter } from "vue-router";
import { useT } from "@/i18n";
import { UserService } from "@/api/UserService";
import {
  USER_SORT_FIELDS,
  type ListQuery,
  type Role,
  type UserListItem,
  type UserSortField,
} from "@/types";
import { formatDate } from "@/utils/format";
import {
  parseListQuery,
  sortToRouteQuery,
  toTablePagination,
} from "@/utils/table-sort";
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
// Bound with v-model:pagination so q-table follows our sort (see utils/table-sort.ts).
const tablePagination = ref(toTablePagination({}, 0));
const selectedUser = ref<UserListItem | null>(null);
const dialogOpen = ref(false);

const pageCount = computed(() =>
  Math.max(1, Math.ceil(total.value / pageSize.value)),
);

const columns = computed<QTableColumn<UserListItem>[]>(() => [
  {
    name: "username",
    sortable: true,
    label: t("admin.users.columns.username"),
    field: "username",
    align: "left",
  },
  {
    name: "email",
    sortable: true,
    label: t("admin.users.columns.email"),
    field: "email",
    align: "left",
  },
  {
    name: "role",
    sortable: true,
    label: t("admin.users.columns.role"),
    field: "role",
    align: "center",
  },
  {
    name: "createdAt",
    sortable: true,
    label: t("admin.users.columns.createdAt"),
    field: "createdAt",
    align: "left",
    format: (iso: string) => formatDate(iso, locale.value),
  },
  {
    name: "printersCount",
    sortable: true,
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

async function loadUsers(query: ListQuery<UserSortField>) {
  tablePagination.value = toTablePagination(query, total.value);
  loading.value = true;
  error.value = null;
  try {
    const result = await UserService.findAll(query);
    users.value = result.data;
    total.value = result.total;
    tablePagination.value = toTablePagination(query, result.total);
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

function onSort(request: Parameters<typeof sortToRouteQuery>[0]) {
  router.push({ query: { ...route.query, ...sortToRouteQuery(request) } });
}

function showPrinters(user: UserListItem) {
  selectedUser.value = user;
  dialogOpen.value = true;
}

onBeforeMount(() => loadUsers(parseListQuery(route.query, USER_SORT_FIELDS)));
onBeforeRouteUpdate((to) =>
  loadUsers(parseListQuery(to.query, USER_SORT_FIELDS)),
);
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
    v-model:pagination="tablePagination"
    hide-pagination
    :no-data-label="t('admin.users.empty')"
    :loading-label="t('common.loading')"
    :aria-label="t('admin.users.title')"
    @request="onSort"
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
