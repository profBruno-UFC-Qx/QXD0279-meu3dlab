<script setup lang="ts">
defineProps<{
  icon: string;
  label: string;
  value: string;
  caption?: string;
  loading?: boolean;
}>();
</script>

<template>
  <q-card flat bordered class="full-height">
    <q-card-section class="row items-center no-wrap">
      <q-avatar
        color="primary"
        text-color="white"
        :icon="icon"
        class="q-mr-md"
      />
      <div class="col">
        <div class="text-subtitle2 text-grey">{{ label }}</div>
        <q-skeleton v-if="loading" type="text" width="3em" class="text-h5" />
        <div v-else class="text-h5 text-weight-bold">{{ value }}</div>
        <div v-if="caption" class="text-caption text-grey">{{ caption }}</div>
      </div>
    </q-card-section>
  </q-card>
</template>
