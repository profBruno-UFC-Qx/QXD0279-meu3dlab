<script setup lang="ts">
import { onBeforeMount, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useT } from "@/i18n";
import { DashboardService } from "@/api/DashboardService";
import { PRINT_JOB_STATUSES, type DashboardStats } from "@/types";
import Alert from "@/components/Alert.vue";
import StatCard from "@/components/StatCard.vue";

/** Shown when the numbers couldn't be loaded. */
const NO_VALUE = "—";

const t = useT();
const { locale } = useI18n();
const stats = ref<DashboardStats | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

function formatCount(value: number | undefined): string {
  return value === undefined ? NO_VALUE : value.toLocaleString(locale.value);
}

async function loadStats() {
  loading.value = true;
  error.value = null;
  try {
    stats.value = await DashboardService.getStats();
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    loading.value = false;
  }
}

onBeforeMount(loadStats);
</script>

<template>
  <div>
    <Alert
      v-if="error"
      :message="error"
      class="q-mb-md"
      @dismiss="error = null"
    />

    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-4">
        <StatCard
          icon="group"
          :label="t('admin.stats.totalUsers')"
          :value="formatCount(stats?.totalUsers)"
          :loading="loading"
        />
      </div>
      <div class="col-12 col-md-4">
        <StatCard
          icon="how_to_reg"
          :label="t('admin.stats.activeUsers')"
          :value="formatCount(stats?.activeUsers)"
          :caption="t('admin.stats.activeUsersHint')"
          :loading="loading"
        />
      </div>
      <div class="col-12 col-md-4">
        <StatCard
          icon="print"
          :label="t('admin.stats.totalPrintJobs')"
          :value="formatCount(stats?.totalPrintJobs)"
          :loading="loading"
        />
      </div>

      <div class="col-12">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-subtitle2 text-grey q-mb-sm">
              {{ t("admin.stats.printJobsByStatus") }}
            </div>
            <div class="row q-gutter-y-sm">
              <div
                v-for="status in PRINT_JOB_STATUSES"
                :key="status"
                class="col-6 col-sm-3 col-md"
              >
                <q-skeleton
                  v-if="loading"
                  type="text"
                  width="2em"
                  class="text-h6"
                />
                <div v-else class="text-h6 text-weight-bold">
                  {{ formatCount(stats?.printJobsByStatus[status]) }}
                </div>
                <div class="text-body2">
                  {{ t(`printJobs.status.${status}`) }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </div>
</template>
