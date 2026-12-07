<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { RouterLink } from "vue-router";
import { useT } from "@/i18n";
import type { Printer } from "@/types";
import { formatPrice } from "@/utils/format";
import PrinterPhoto from "@/components/PrinterPhoto.vue";

const props = defineProps<Printer>();

const t = useT();
const { locale } = useI18n();

const price = computed(() => formatPrice(props.price, locale.value));
</script>

<template>
  <RouterLink
    :to="{ name: 'printer-detail', params: { id: props.id } }"
    class="card-link"
  >
    <q-card flat bordered class="full-height">
      <PrinterPhoto :photo-url="props.photoUrl" :name="props.name">
        <q-badge
          class="absolute-top-right q-ma-sm"
          :color="props.available ? 'positive' : 'grey-7'"
          :label="
            props.available
              ? t('printers.list.available')
              : t('printers.list.unavailable')
          "
        />
      </PrinterPhoto>

      <q-card-section>
        <div class="text-h6 ellipsis">{{ props.name }}</div>
        <div class="text-caption text-grey ellipsis">{{ props.model }}</div>
        <div class="text-caption ellipsis">
          {{ t("printers.list.owner", { name: props.owner.username }) }}
        </div>
        <div class="text-subtitle1 text-weight-bold text-primary q-mt-sm">
          {{ t("printers.list.perHour", { price }) }}
        </div>
      </q-card-section>
    </q-card>
  </RouterLink>
</template>

<style scoped>
.card-link {
  display: block;
  height: 100%;
  color: inherit;
  text-decoration: none;
  transition: transform 0.2s ease;
}

.card-link:hover,
.card-link:focus-visible {
  transform: translateY(-4px);
}
</style>
