<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useT } from "@/i18n";
import { UserService } from "@/api/UserService";
import type { Printer, UserListItem } from "@/types";
import { formatPrice } from "@/utils/format";
import PrinterPhoto from "@/components/PrinterPhoto.vue";
import LoadingSpinner from "@/components/LoadingSpinner.vue";
import Alert from "@/components/Alert.vue";

const props = defineProps<{ user: UserListItem | null }>();
const open = defineModel<boolean>({ required: true });

const t = useT();
const { locale } = useI18n();
const printers = ref<Printer[]>([]);
const total = ref(0);
const pageSize = ref(1);
const page = ref(1);
const loading = ref(false);
const error = ref<string | null>(null);

const pageCount = computed(() =>
  Math.max(1, Math.ceil(total.value / pageSize.value)),
);

async function loadPrinters(target: number) {
  if (!props.user) return;
  loading.value = true;
  error.value = null;
  try {
    const result = await UserService.findPrinters(props.user.id, target);
    printers.value = result.data;
    total.value = result.total;
    pageSize.value = result.pageSize;
    page.value = result.page;
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    loading.value = false;
  }
}

// Each time the dialog opens, start from the first page of the selected user.
watch(open, (isOpen) => {
  if (!isOpen) return;
  printers.value = [];
  total.value = 0;
  loadPrinters(1);
});
</script>

<template>
  <q-dialog v-model="open">
    <q-card class="dialog-card">
      <q-card-section class="row items-center no-wrap q-pb-none">
        <div class="col">
          <div class="text-h6">
            {{
              t("admin.users.printersTitle", { username: user?.username ?? "" })
            }}
          </div>
          <div class="text-caption text-grey">{{ user?.email }}</div>
        </div>
        <q-btn
          v-close-popup
          flat
          round
          dense
          icon="close"
          :aria-label="t('common.close')"
        />
      </q-card-section>

      <q-card-section>
        <Alert
          v-if="error"
          :message="error"
          class="q-mb-md"
          @dismiss="error = null"
        />
        <LoadingSpinner v-if="loading" />
        <p v-else-if="!error && printers.length === 0" class="text-grey">
          {{ t("admin.users.noPrinters") }}
        </p>

        <q-list v-else-if="!loading" bordered separator class="rounded-borders">
          <q-item
            v-for="printer in printers"
            :key="printer.id"
            v-close-popup
            clickable
            :to="{ name: 'printer-detail', params: { id: printer.id } }"
          >
            <q-item-section avatar>
              <div class="thumbnail">
                <PrinterPhoto
                  :photo-url="printer.photoUrl"
                  :name="printer.name"
                  class="rounded-borders"
                />
              </div>
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-weight-medium">
                {{ printer.name }}
              </q-item-label>
              <q-item-label caption>{{ printer.model }}</q-item-label>
            </q-item-section>
            <q-item-section side top class="items-end">
              <q-item-label>
                {{ formatPrice(printer.price, locale) }}
              </q-item-label>
              <q-badge
                :color="printer.available ? 'positive' : 'grey-7'"
                :label="
                  printer.available
                    ? t('printers.list.available')
                    : t('printers.list.unavailable')
                "
              />
            </q-item-section>
          </q-item>
        </q-list>

        <div v-if="pageCount > 1" class="flex flex-center q-mt-md">
          <q-pagination
            :model-value="page"
            :max="pageCount"
            direction-links
            @update:model-value="loadPrinters"
          />
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.dialog-card {
  width: 560px;
  max-width: 90vw;
}

.thumbnail {
  width: 56px;
}
</style>
