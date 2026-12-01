<script setup lang="ts">
import { useT } from "@/i18n";

const t = useT();
</script>

<template>
  <div>
    <h1 class="text-h5">{{ t("pages.adminDashboard") }}</h1>
    <p class="text-grey">{{ t("common.underConstruction") }}</p>
  </div>
</template>
