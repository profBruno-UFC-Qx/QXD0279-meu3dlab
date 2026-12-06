<script setup lang="ts">
import { PrintJobService } from "@/api/PrintJobService";
import { usePrintJobs } from "@/composables/usePrintJobs";
import { useT } from "@/i18n";
import {
  RECEIVED_JOB_SORT_FIELDS,
  type PrintJob,
  type PrintJobStatus,
} from "@/types";
import Alert from "@/components/Alert.vue";
import PrintJobContact from "@/components/PrintJobContact.vue";
import PrintJobsTable from "@/components/PrintJobsTable.vue";

/** Statuses the owner can set, with the look of their buttons. */
const ACTIONS = {
  accepted: { icon: "check", color: "positive" },
  rejected: { icon: "close", color: "negative" },
  printing: { icon: "print", color: "primary" },
  done: { icon: "done_all", color: "positive" },
  canceled_by_owner: { icon: "cancel", color: "negative" },
} as const;

type OwnerAction = keyof typeof ACTIONS;

/** The backend enforces the same rules. */
const NEXT_STATUSES: Record<PrintJobStatus, OwnerAction[]> = {
  pending: ["accepted", "rejected"],
  accepted: ["printing", "canceled_by_owner"],
  printing: ["done", "canceled_by_owner"],
  done: [],
  rejected: [],
  canceled_by_owner: [],
  canceled_by_client: [],
};

const t = useT();
const {
  jobs,
  page,
  pageCount,
  tablePagination,
  loading,
  error,
  goToPage,
  onSort,
  confirmAction,
} = usePrintJobs(RECEIVED_JOB_SORT_FIELDS, PrintJobService.findReceived);

function confirmStatus(job: PrintJob, status: OwnerAction) {
  confirmAction({
    title: t(`printJobs.owner.actions.${status}`),
    message: t(`printJobs.owner.confirm.${status}`, {
      name: job.client.username,
    }),
    color: ACTIONS[status].color,
    success: t("printJobs.updated"),
    run: () => PrintJobService.updateStatus(job.id, status),
  });
}
</script>

<template>
  <h1 class="text-h5 q-mt-none q-mb-md">{{ t("pages.receivedJobs") }}</h1>

  <Alert
    v-if="error"
    :message="error"
    class="q-mb-md"
    @dismiss="error = null"
  />

  <PrintJobsTable
    v-model:pagination="tablePagination"
    view="owner"
    :jobs="jobs"
    :page="page"
    :page-count="pageCount"
    :loading="loading"
    :title="t('pages.receivedJobs')"
    :empty-label="t('printJobs.owner.empty')"
    @page="goToPage"
    @sort="onSort"
  >
    <template #contact="{ job }">
      <PrintJobContact
        :phone="job.clientPhone"
        :hint="
          job.status === 'accepted'
            ? t('printJobs.owner.contactHint')
            : undefined
        "
      />
    </template>

    <template #actions="{ job }">
      <q-btn
        v-for="status in NEXT_STATUSES[job.status]"
        :key="status"
        flat
        dense
        no-caps
        :color="ACTIONS[status].color"
        :icon="ACTIONS[status].icon"
        :label="t(`printJobs.owner.actions.${status}`)"
        @click="confirmStatus(job, status)"
      />
    </template>
  </PrintJobsTable>
</template>
