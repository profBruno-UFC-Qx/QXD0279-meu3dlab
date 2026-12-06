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
  <div v-if="hint" class="text-caption text-grey">{{ hint }}</div>
</template>
