<script setup lang="ts">
import { mdiWhatsapp } from "@quasar/extras/mdi-v7";
import { useT } from "@/i18n";
import { formatPhone, whatsappUrl } from "@/utils/format";

/** WhatsApp of the other person in the job. Without a `hint`, only the number shows. */
defineProps<{ phone: string | null; hint?: string }>();

const t = useT();
</script>

<template>
  <div v-if="phone" class="q-mt-xs">
    <a
      :href="whatsappUrl(phone)"
      target="_blank"
      rel="noopener noreferrer"
      :aria-label="`${t('printJobs.whatsapp')}: ${formatPhone(phone)}`"
      class="text-positive"
    >
      <q-icon :name="mdiWhatsapp" size="xs" class="q-mr-xs" />{{
        formatPhone(phone)
      }}
      <q-tooltip>{{ t("printJobs.whatsapp") }}</q-tooltip>
    </a>
  </div>
  <div v-if="hint" class="hint text-caption text-grey">{{ hint }}</div>
</template>

<style scoped>
/* Table cells don't wrap; without this the hint pushes the actions out of view. */
.hint {
  max-width: 160px;
  line-height: 1.3;
  white-space: normal;
}
</style>
