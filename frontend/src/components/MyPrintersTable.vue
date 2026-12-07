<script setup lang="ts">
import { computed, onBeforeMount, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useQuasar, type QTableColumn } from "quasar";
import { onBeforeRouteUpdate, useRoute, useRouter } from "vue-router";
import { useT } from "@/i18n";
import { ApiError } from "@/api/ApiError";
import { PrinterService } from "@/api/PrinterService";
import {
  MY_PRINTER_SORT_FIELDS,
  type ListQuery,
  type MyPrinterSortField,
  type Printer,
} from "@/types";
import { formatPrice } from "@/utils/format";
import {
  parseListQuery,
  sortToRouteQuery,
  toTablePagination,
} from "@/utils/table-sort";
import PrinterPhoto from "@/components/PrinterPhoto.vue";
import Alert from "@/components/Alert.vue";

const t = useT();
const $q = useQuasar();
const { locale } = useI18n();
const route = useRoute();
const router = useRouter();
const printers = ref<Printer[]>([]);
const total = ref(0);
const pageSize = ref(1);
const page = ref(1);
const loading = ref(true);
const error = ref<string | null>(null);

// Bound with v-model:pagination so q-table follows our sort (see utils/table-sort.ts).
const tablePagination = ref(toTablePagination({}, 0));

const pageCount = computed(() =>
  Math.max(1, Math.ceil(total.value / pageSize.value)),
);

const columns = computed<QTableColumn<Printer>[]>(() => [
  {
    name: "photo",
    label: t("printers.mine.columns.photo"),
    field: "photoUrl",
    align: "left",
  },
  {
    name: "name",
    sortable: true,
    label: t("printers.mine.columns.name"),
    field: "name",
    align: "left",
  },
  {
    name: "price",
    sortable: true,
    label: t("printers.mine.columns.price"),
    field: "price",
    align: "right",
    format: (price: number) => formatPrice(price, locale.value),
  },
  {
    name: "available",
    sortable: true,
    label: t("printers.mine.columns.status"),
    field: "available",
    align: "center",
  },
  {
    name: "actions",
    label: t("printers.mine.columns.actions"),
    field: "id",
    align: "right",
  },
]);

function currentQuery(): ListQuery<MyPrinterSortField> {
  return parseListQuery(route.query, MY_PRINTER_SORT_FIELDS);
}

async function loadPrinters(query: ListQuery<MyPrinterSortField>) {
  tablePagination.value = toTablePagination(query, total.value);
  loading.value = true;
  error.value = null;
  try {
    const result = await PrinterService.findMine(query);
    printers.value = result.data;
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

function onSort(request: Parameters<typeof sortToRouteQuery>[0]) {
  router.push({ query: { ...route.query, ...sortToRouteQuery(request) } });
}

onBeforeMount(() => loadPrinters(currentQuery()));
onBeforeRouteUpdate((to) =>
  loadPrinters(parseListQuery(to.query, MY_PRINTER_SORT_FIELDS)),
);

async function deletePrinter(printer: Printer) {
  $q.loading.show({ message: t("printers.mine.deleting") });
  try {
    await PrinterService.deleteById(printer.id);
    $q.notify({
      type: "positive",
      message: t("printers.mine.deleted", { name: printer.name }),
    });
    // Deleting the last row of a page moves back one page.
    if (printers.value.length === 1 && page.value > 1) goToPage(page.value - 1);
    else await loadPrinters(currentQuery());
  } catch (e) {
    $q.notify({
      type: "negative",
      message:
        e instanceof ApiError && e.status === 409
          ? t("printers.mine.hasOpenJobs")
          : (e as Error).message,
    });
  } finally {
    $q.loading.hide();
  }
}

function confirmDelete(printer: Printer) {
  $q.dialog({
    title: t("printers.mine.confirmTitle"),
    message: t("printers.mine.confirmMessage", { name: printer.name }),
    cancel: { label: t("common.cancel"), flat: true },
    ok: { label: t("printers.mine.delete"), color: "negative" },
    persistent: true,
  }).onOk(() => deletePrinter(printer));
}
</script>

<template>
  <div class="row items-center justify-between q-mb-md">
    <h2 class="text-h6 q-my-none">{{ t("printers.mine.title") }}</h2>
    <q-btn
      color="primary"
      icon="add"
      :label="t('printers.mine.add')"
      :to="{ name: 'printer-new' }"
    />
  </div>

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
    :rows="printers"
    :columns="columns"
    :loading="loading"
    v-model:pagination="tablePagination"
    hide-pagination
    :no-data-label="t('printers.mine.empty')"
    :loading-label="t('common.loading')"
    :aria-label="t('printers.mine.title')"
    @request="onSort"
  >
    <template #body-cell-photo="props">
      <q-td :props="props">
        <div class="thumbnail">
          <PrinterPhoto
            :photo-url="props.row.photoUrl"
            :name="props.row.name"
            class="rounded-borders"
          />
        </div>
      </q-td>
    </template>

    <template #body-cell-name="props">
      <q-td :props="props">
        <div class="text-weight-medium">{{ props.row.name }}</div>
        <div class="text-caption text-grey">{{ props.row.model }}</div>
      </q-td>
    </template>

    <template #body-cell-available="props">
      <q-td :props="props">
        <q-badge
          :color="props.row.available ? 'positive' : 'grey-7'"
          :label="
            props.row.available
              ? t('printers.list.available')
              : t('printers.list.unavailable')
          "
        />
      </q-td>
    </template>

    <template #body-cell-actions="props">
      <q-td :props="props" class="q-gutter-x-xs">
        <q-btn
          flat
          round
          dense
          icon="visibility"
          :aria-label="t('printers.mine.view')"
          :to="{ name: 'printer-detail', params: { id: props.row.id } }"
        >
          <q-tooltip>{{ t("printers.mine.view") }}</q-tooltip>
        </q-btn>
        <q-btn
          flat
          round
          dense
          color="primary"
          icon="edit"
          :aria-label="t('printers.mine.edit')"
          :to="{ name: 'printer-edit', params: { id: props.row.id } }"
        >
          <q-tooltip>{{ t("printers.mine.edit") }}</q-tooltip>
        </q-btn>
        <q-btn
          flat
          round
          dense
          color="negative"
          icon="delete"
          :aria-label="t('printers.mine.delete')"
          @click="confirmDelete(props.row)"
        >
          <q-tooltip>{{ t("printers.mine.delete") }}</q-tooltip>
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
</template>

<style scoped>
.thumbnail {
  width: 64px;
}
</style>
