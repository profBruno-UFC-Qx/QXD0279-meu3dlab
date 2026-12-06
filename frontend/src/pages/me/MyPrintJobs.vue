<script setup lang="ts">
import { PrintJobService } from "@/api/PrintJobService";
import { usePrintJobs } from "@/composables/usePrintJobs";
import { useT } from "@/i18n";
import type { PrintJob } from "@/types";
import { formatPhone } from "@/utils/format";
import Alert from "@/components/Alert.vue";
import PrintJobsTable from "@/components/PrintJobsTable.vue";

const t = useT();
const {
  jobs,
  page,
  pageCount,
  tablePagination,
  loading,
  error,
  goToPage,
  confirmAction,
} = usePrintJobs([], PrintJobService.findMine);

function confirmDelete(job: PrintJob) {
  confirmAction({
    title: t("printJobs.mine.delete"),
    message: t("printJobs.mine.deleteMessage", { name: job.printer.name }),
    color: "negative",
    success: t("printJobs.mine.deleted"),
    run: () => PrintJobService.deleteById(job.id),
  });
}

function confirmCancel(job: PrintJob) {
  confirmAction({
    title: t("printJobs.mine.cancel"),
    message: t("printJobs.mine.cancelMessage", { name: job.printer.name }),
    color: "negative",
    success: t("printJobs.updated"),
    run: () => PrintJobService.updateStatus(job.id, "canceled_by_client"),
  });
}
</script>

<template>
  <h1 class="text-h5 q-mt-none q-mb-md">{{ t("pages.myJobs") }}</h1>

  <Alert
    v-if="error"
    :message="error"
    class="q-mb-md"
    @dismiss="error = null"
  />

  <PrintJobsTable
    v-model:pagination="tablePagination"
    view="client"
    :jobs="jobs"
    :page="page"
    :page-count="pageCount"
    :loading="loading"
    :title="t('pages.myJobs')"
    :empty-label="t('printJobs.mine.empty')"
    @page="goToPage"
  >
    <template #contact="{ job }">
      <div v-if="job.ownerPhone" class="q-mt-xs">
        <q-icon name="phone" class="q-mr-xs" />
        <a :href="`tel:+55${job.ownerPhone}`" class="text-primary">{{
          formatPhone(job.ownerPhone)
        }}</a>
      </div>
      <div v-if="job.status === 'accepted'" class="text-caption text-grey">
        {{ t("printJobs.mine.contactHint") }}
      </div>
    </template>

    <template #actions="{ job }">
      <q-btn
        v-if="job.status === 'pending'"
        flat
        dense
        no-caps
        color="negative"
        icon="delete"
        :label="t('printJobs.mine.delete')"
        @click="confirmDelete(job)"
      />
      <q-btn
        v-else-if="job.status === 'accepted'"
        flat
        dense
        no-caps
        color="negative"
        icon="cancel"
        :label="t('printJobs.mine.cancel')"
        @click="confirmCancel(job)"
      />
    </template>
  </PrintJobsTable>
</template>
