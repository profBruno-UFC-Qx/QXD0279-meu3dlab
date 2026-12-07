<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useT } from "@/i18n";
import type { PrintJob, PrintJobStatus } from "@/types";
import { formatDate } from "@/utils/format";

const props = defineProps<{ job: PrintJob }>();

const COLORS: Record<PrintJobStatus, string> = {
  pending: "orange-9",
  accepted: "primary",
  printing: "deep-purple",
  done: "positive",
  rejected: "negative",
  canceled_by_owner: "grey-7",
  canceled_by_client: "grey-7",
};

const t = useT();
const { locale } = useI18n();
const doneOn = computed(() =>
  props.job.doneAt ? formatDate(props.job.doneAt, locale.value) : null,
);
</script>

<template>
  <q-badge
    :color="COLORS[job.status]"
    :label="t(`printJobs.statusLabel.${job.status}`)"
  />
  <div v-if="doneOn" class="text-caption text-grey">
    {{ t("printJobs.doneOn", { date: doneOn }) }}
  </div>
</template>
