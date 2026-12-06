<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { QTableColumn } from "quasar";
import { useT } from "@/i18n";
import type { PrintJob } from "@/types";
import { formatDate, formatDateTime } from "@/utils/format";
import type { TablePagination, TableRequest } from "@/utils/table-sort";
import PrintJobStatusBadge from "@/components/PrintJobStatusBadge.vue";

/**
 * `client` sees the printer and its owner; `owner` sees the printer's model, who requested the job and its
 * last update, and can sort the columns.
 */
const props = defineProps<{
  jobs: PrintJob[];
  view: "client" | "owner";
  page: number;
  pageCount: number;
  loading: boolean;
  title: string;
  emptyLabel: string;
}>();

/** Keep it in a ref made by `toTablePagination`. */
const pagination = defineModel<TablePagination>("pagination", {
  required: true,
});

defineEmits<{ page: [page: number]; sort: [request: TableRequest] }>();
defineSlots<{
  contact?: (props: { job: PrintJob }) => unknown;
  actions: (props: { job: PrintJob }) => unknown;
}>();

const t = useT();
const { locale } = useI18n();

const columns = computed<QTableColumn<PrintJob>[]>(() => {
  const isOwner = props.view === "owner";
  const all: (QTableColumn<PrintJob> & { ownerOnly?: boolean })[] = [
    {
      name: "printer",
      sortable: isOwner,
      label: t("printJobs.columns.printer"),
      field: (job) => job.printer.name,
      align: "left",
    },
    {
      name: "client",
      ownerOnly: true,
      sortable: true,
      label: t("printJobs.columns.client"),
      field: (job) => job.client.username,
      align: "left",
    },
    {
      name: "description",
      label: t("printJobs.columns.description"),
      field: "description",
      align: "left",
    },
    {
      name: "createdAt",
      sortable: isOwner,
      label: t("printJobs.columns.createdAt"),
      field: "createdAt",
      align: "left",
      format: (date: string) =>
        isOwner
          ? formatDateTime(date, locale.value)
          : formatDate(date, locale.value),
    },
    {
      name: "updatedAt",
      ownerOnly: true,
      sortable: true,
      label: t("printJobs.columns.updatedAt"),
      field: "updatedAt",
      align: "left",
      format: (date: string) => formatDateTime(date, locale.value),
    },
    {
      name: "status",
      sortable: isOwner,
      label: t("printJobs.columns.status"),
      field: "status",
      align: "left",
    },
    {
      name: "actions",
      label: t("printJobs.columns.actions"),
      field: "id",
      align: "right",
    },
  ];
  return all.filter((column) => isOwner || !column.ownerOnly);
});
</script>

<template>
  <q-table
    flat
    bordered
    row-key="id"
    :rows="jobs"
    :columns="columns"
    :loading="loading"
    v-model:pagination="pagination"
    hide-pagination
    :no-data-label="emptyLabel"
    :loading-label="t('common.loading')"
    :aria-label="title"
    @request="$emit('sort', $event)"
  >
    <template #body-cell-printer="cell">
      <q-td :props="cell">
        <div class="text-weight-medium">{{ cell.row.printer.name }}</div>
        <div class="text-caption text-grey">
          {{
            view === "owner"
              ? cell.row.printer.model
              : t("printers.list.owner", { name: cell.row.owner.username })
          }}
        </div>
      </q-td>
    </template>

    <template #body-cell-description="cell">
      <q-td :props="cell">
        <div class="description">{{ cell.row.description }}</div>
      </q-td>
    </template>

    <template #body-cell-status="cell">
      <q-td :props="cell">
        <PrintJobStatusBadge :job="cell.row" />
        <slot name="contact" :job="cell.row" />
      </q-td>
    </template>

    <template #body-cell-actions="cell">
      <q-td :props="cell">
        <!-- Stacked: side by side, the labels don't fit next to the other columns. -->
        <div class="column items-end">
          <slot name="actions" :job="cell.row" />
        </div>
      </q-td>
    </template>
  </q-table>

  <div v-if="pageCount > 1" class="flex flex-center q-mt-md">
    <q-pagination
      :model-value="page"
      :max="pageCount"
      direction-links
      boundary-links
      @update:model-value="$emit('page', $event)"
    />
  </div>
</template>

<style scoped>
.description {
  min-width: 200px;
  max-width: 400px;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
</style>
