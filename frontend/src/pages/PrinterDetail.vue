<script setup lang="ts">
import { computed, onBeforeMount, ref } from "vue";
import { useI18n } from "vue-i18n";
import { onBeforeRouteUpdate, useRoute, useRouter } from "vue-router";
import { useT } from "@/i18n";
import { usePrinter } from "@/composables/usePrinter";
import { useAuthStore } from "@/stores/authStore";
import { formatDate, formatPrice } from "@/utils/format";
import HirePrinterDialog from "@/components/HirePrinterDialog.vue";
import PrinterPhoto from "@/components/PrinterPhoto.vue";
import LoadingSpinner from "@/components/LoadingSpinner.vue";
import Alert from "@/components/Alert.vue";

const t = useT();
const { locale } = useI18n();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { printer, loading, error, loadPrinter } = usePrinter();
const hiring = ref(false);

/**
 * Goes back to wherever the user came from (list with its filters, my printers, ...).
 * When the page was opened directly (shared link, new tab) there is no in-app history,
 * so it falls back to the printer list instead of leaving the app.
 */
function goBack() {
  if (window.history.state?.back) router.back();
  else router.push({ name: "printers" });
}

onBeforeMount(() => loadPrinter(String(route.params.id)));
onBeforeRouteUpdate((to, from) => {
  if (to.params.id !== from.params.id) loadPrinter(String(to.params.id));
});

const price = computed(() =>
  printer.value ? formatPrice(printer.value.price, locale.value) : "",
);
const listedOn = computed(() =>
  printer.value ? formatDate(printer.value.createdAt, locale.value) : "",
);
// The store has no user id yet; usernames are unique, so they identify the owner.
const isOwner = computed(
  () =>
    authStore.isAuthenticated &&
    authStore.username === printer.value?.owner.username,
);
</script>

<template>
  <LoadingSpinner v-if="loading" />
  <Alert v-else-if="error" :message="error" @dismiss="error = null" />
  <div v-else-if="printer">
    <q-btn
      flat
      no-caps
      icon="arrow_back"
      :label="t('common.back')"
      @click="goBack"
      class="q-mb-md"
    />
    <q-card flat bordered>
      <q-card-section>
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-5">
            <PrinterPhoto
              :photo-url="printer.photoUrl"
              :name="printer.name"
              class="rounded-borders"
            />
          </div>

          <div class="col-12 col-md-7 column">
            <q-badge
              class="self-start"
              :color="printer.available ? 'positive' : 'grey-7'"
              :label="
                printer.available
                  ? t('printers.list.available')
                  : t('printers.list.unavailable')
              "
            />
            <h1 class="text-h4 text-weight-bold q-mt-sm q-mb-none">
              {{ printer.name }}
            </h1>
            <div class="text-subtitle1 text-grey">{{ printer.model }}</div>
            <div class="text-h5 text-primary text-weight-bold q-my-md">
              {{ t("printers.list.perHour", { price }) }}
            </div>
            <div class="text-body2">
              <q-icon name="person" class="q-mr-xs" />
              {{
                t("printers.detail.offeredBy", { name: printer.owner.username })
              }}
            </div>
            <div class="text-body2 text-grey q-mb-md">
              <q-icon name="event" class="q-mr-xs" />
              {{ t("printers.detail.listedOn", { date: listedOn }) }}
            </div>

            <template v-if="printer.description">
              <div class="text-overline text-grey">
                {{ t("printers.detail.description") }}
              </div>
              <p class="text-body1 description">{{ printer.description }}</p>
            </template>

            <q-space />
            <q-separator class="q-my-md" />

            <p v-if="isOwner" class="text-body2 text-grey q-mb-none">
              {{ t("printers.detail.yours") }}
            </p>
            <template v-else>
              <q-btn
                v-if="!authStore.isAuthenticated"
                color="primary"
                icon="login"
                :label="t('printers.detail.loginToHire')"
                :disable="!printer.available"
                :to="{ name: 'login', query: { redirect: route.fullPath } }"
                class="self-start"
              />
              <q-btn
                v-else
                color="primary"
                icon="print"
                :label="t('printers.detail.hire')"
                :disable="!printer.available"
                class="self-start"
                @click="hiring = true"
              />
              <p
                v-if="!printer.available"
                class="text-caption text-grey q-mt-sm q-mb-none"
              >
                {{ t("printers.detail.busy") }}
              </p>
            </template>
          </div>
        </div>
      </q-card-section>
    </q-card>
    <HirePrinterDialog v-model="hiring" :printer="printer" />
  </div>
</template>

<style scoped>
.description {
  line-height: 1.7;
  white-space: pre-line;
}
</style>
