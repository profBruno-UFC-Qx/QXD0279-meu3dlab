<script setup lang="ts">
import { useT } from "@/i18n";

withDefaults(
  defineProps<{ photoUrl: string | null; name: string; ratio?: number }>(),
  {
    ratio: 4 / 3,
  },
);

const t = useT();
</script>

<template>
  <q-img v-if="photoUrl" :src="photoUrl" :alt="name" :ratio="ratio">
    <slot />
  </q-img>
  <q-responsive v-else :ratio="ratio" class="bg-grey-3">
    <div
      class="fit flex flex-center"
      role="img"
      :aria-label="t('printers.list.noPhoto')"
    >
      <q-icon name="print" size="4em" color="grey-6" />
    </div>
    <div class="absolute-full">
      <slot />
    </div>
  </q-responsive>
</template>
