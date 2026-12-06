<script setup lang="ts">
import { formatPhone } from "@/utils/format";

/** Phone of the other person in the job. Without a `hint`, only the phone shows. */
defineProps<{ phone: string | null; hint?: string }>();
</script>

<template>
  <div v-if="phone" class="q-mt-xs">
    <q-icon name="phone" class="q-mr-xs" />
    <a :href="`tel:+55${phone}`" class="text-primary">{{
      formatPhone(phone)
    }}</a>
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
