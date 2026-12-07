<script setup lang="ts">
import { computed, onBeforeMount, ref } from "vue";
import { useQuasar } from "quasar";
import { useRoute, useRouter } from "vue-router";
import { useT } from "@/i18n";
import { ApiError } from "@/api/ApiError";
import { PrinterService } from "@/api/PrinterService";
import { usePrinter } from "@/composables/usePrinter";
import { useAuthStore } from "@/stores/authStore";
import type { PrinterInput } from "@/types";
import {
  isHttpUrl,
  maxLength,
  minValue,
  required,
  url,
} from "@/utils/validation";
import PrinterPhoto from "@/components/PrinterPhoto.vue";
import LoadingSpinner from "@/components/LoadingSpinner.vue";
import Alert from "@/components/Alert.vue";

const t = useT();
const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { printer, loading, error: loadError, loadPrinter } = usePrinter();

const form = ref<PrinterInput>({
  name: "",
  model: "",
  description: null,
  price: 0,
  photoUrl: null,
  available: true,
});
const saving = ref(false);
const saveError = ref<string | null>(null);

const printerId = computed(() => route.params.id as string | undefined);
const isEditing = computed(() => !!printerId.value);
const busy = computed(() => loading.value || saving.value);
const errorMessage = computed(() => loadError.value ?? saveError.value);
const previewUrl = computed(() =>
  isHttpUrl(form.value.photoUrl) ? form.value.photoUrl : null,
);

function dismissError() {
  loadError.value = null;
  saveError.value = null;
}

onBeforeMount(async () => {
  if (!printerId.value) return;
  await loadPrinter(printerId.value);
  if (!printer.value) return;
  // Only the owner edits a printer; the backend answers 403 anyway.
  if (printer.value.owner.username !== authStore.username) {
    await router.replace({ name: "not-found" });
    return;
  }
  const { name, model, description, price, photoUrl, available } =
    printer.value;
  form.value = { name, model, description, price, photoUrl, available };
});

async function submit() {
  saving.value = true;
  saveError.value = null;
  const input: PrinterInput = {
    ...form.value,
    description: form.value.description?.trim() || null,
    photoUrl: form.value.photoUrl?.trim() || null,
  };
  try {
    if (printerId.value) {
      await PrinterService.update(printerId.value, input);
    } else {
      await PrinterService.create(input);
    }
    $q.notify({
      type: "positive",
      message: isEditing.value
        ? t("printers.form.updated")
        : t("printers.form.created"),
    });
    await router.push({ name: "profile" });
  } catch (e) {
    saveError.value =
      e instanceof ApiError && e.status === 409
        ? isEditing.value
          ? t("printers.form.editConflict")
          : t("printers.form.conflict")
        : (e as Error).message;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div class="row justify-center">
    <div class="col-12 col-md-10 col-lg-8">
      <h1 class="text-h5 q-mt-none q-mb-md">
        {{
          isEditing ? t("printers.form.editTitle") : t("printers.form.newTitle")
        }}
      </h1>

      <Alert
        v-if="errorMessage"
        :message="errorMessage"
        class="q-mb-md"
        @dismiss="dismissError"
      />
      <LoadingSpinner v-if="loading" />

      <q-card v-else flat bordered>
        <q-form @submit="submit">
          <q-card-section>
            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-4">
                <PrinterPhoto
                  :photo-url="previewUrl"
                  :name="form.name || t('printers.form.photoPreview')"
                  class="rounded-borders"
                />
              </div>

              <div class="col-12 col-sm-8">
                <q-input
                  v-model="form.name"
                  outlined
                  :label="t('printers.form.name')"
                  autocomplete="off"
                  lazy-rules
                  :rules="[required, maxLength(100)]"
                  :disable="busy"
                />
                <q-input
                  v-model="form.model"
                  outlined
                  :label="t('printers.form.model')"
                  :hint="t('printers.form.modelHint')"
                  autocomplete="off"
                  lazy-rules
                  :rules="[required, maxLength(100)]"
                  :disable="busy"
                />
                <q-input
                  v-model.number="form.price"
                  outlined
                  type="number"
                  step="0.01"
                  min="0"
                  prefix="R$"
                  :label="t('printers.form.price')"
                  lazy-rules
                  :rules="[required, minValue(0)]"
                  :disable="busy"
                />
                <q-input
                  v-model="form.photoUrl"
                  outlined
                  type="url"
                  clearable
                  :label="t('printers.form.photoUrl')"
                  :hint="t('printers.form.photoUrlHint')"
                  autocomplete="off"
                  lazy-rules
                  :rules="[url, maxLength(500)]"
                  :disable="busy"
                />
              </div>

              <div class="col-12">
                <q-input
                  v-model="form.description"
                  outlined
                  autogrow
                  type="textarea"
                  :label="t('printers.form.description')"
                  :hint="t('printers.form.descriptionHint')"
                  lazy-rules
                  :rules="[maxLength(2000)]"
                  :disable="busy"
                />
                <q-toggle
                  v-model="form.available"
                  :label="t('printers.form.available')"
                  :disable="busy"
                />
              </div>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-md">
            <q-btn
              flat
              :label="t('common.cancel')"
              :to="{ name: 'profile' }"
              :disable="saving"
            />
            <q-btn
              type="submit"
              color="primary"
              :label="
                isEditing ? t('printers.form.save') : t('printers.form.create')
              "
              :loading="saving"
              :disable="loading"
            >
              <template #loading>
                <q-spinner class="on-left" />
                {{ t("printers.form.saving") }}
              </template>
            </q-btn>
          </q-card-actions>
        </q-form>
      </q-card>
    </div>
  </div>
</template>
