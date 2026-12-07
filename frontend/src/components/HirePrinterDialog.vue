<script setup lang="ts">
import { ref } from "vue";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { ApiError } from "@/api/ApiError";
import { PrintJobService } from "@/api/PrintJobService";
import { useT } from "@/i18n";
import type { Printer } from "@/types";
import { maxLength, notBlank } from "@/utils/validation";
import Alert from "@/components/Alert.vue";

const props = defineProps<{ printer: Printer }>();
const open = defineModel<boolean>({ required: true });

const t = useT();
const $q = useQuasar();
const router = useRouter();
const description = ref("");
const saving = ref(false);
const error = ref<string | null>(null);

async function submit() {
  saving.value = true;
  error.value = null;
  try {
    await PrintJobService.create(props.printer.id, description.value.trim());
    $q.notify({ type: "positive", message: t("printJobs.hire.success") });
    await router.push({ name: "my-jobs" });
  } catch (e) {
    error.value =
      e instanceof ApiError && e.status === 409
        ? t("printers.detail.busy")
        : (e as Error).message;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <q-dialog v-model="open" :persistent="saving">
    <q-card class="hire-card">
      <q-form @submit="submit">
        <q-card-section>
          <h2 class="text-h6 q-my-none">
            {{ t("printJobs.hire.title", { name: printer.name }) }}
          </h2>
          <p class="text-body2 text-grey q-mt-sm q-mb-none">
            {{ t("printJobs.hire.hint") }}
          </p>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <Alert
            v-if="error"
            :message="error"
            class="q-mb-md"
            @dismiss="error = null"
          />
          <q-input
            v-model="description"
            outlined
            autogrow
            autofocus
            type="textarea"
            :label="t('printJobs.hire.description')"
            :hint="t('printJobs.hire.descriptionHint')"
            lazy-rules
            :rules="[notBlank, maxLength(2000)]"
            :disable="saving"
          />
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md">
          <q-btn
            v-close-popup
            flat
            :label="t('common.cancel')"
            :disable="saving"
          />
          <q-btn
            type="submit"
            color="primary"
            :label="t('printJobs.hire.submit')"
            :loading="saving"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.hire-card {
  width: 100%;
  max-width: 500px;
}
</style>
