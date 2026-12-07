<script setup lang="ts">
import { useT } from "@/i18n";

const t = useT();
</script>

<template>
  <div class="column items-center q-py-xl q-gutter-md text-center">
    <q-avatar size="5em" color="warning" text-color="dark" icon="warning" />
    <div class="text-h6">{{ t("notFound.message") }}</div>
    <q-btn
      color="primary"
      icon="home"
      :label="t('notFound.backHome')"
      :to="{ name: 'home' }"
    />
  </div>
</template>
