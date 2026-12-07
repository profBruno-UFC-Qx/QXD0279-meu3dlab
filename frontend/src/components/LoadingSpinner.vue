<script setup lang="ts">
import { useT } from "@/i18n";

defineProps<{ label?: string }>();

const t = useT();
</script>

<template>
  <div
    class="flex flex-center q-py-xl"
    role="status"
    :aria-label="label ?? t('common.loading')"
  >
    <q-spinner-ball size="3em" color="grey" />
  </div>
</template>
