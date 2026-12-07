<script setup lang="ts">
import { computed } from "vue";
import type { RouteLocationRaw } from "vue-router";
import { useT } from "@/i18n";
import { useAuthStore } from "@/stores/authStore";

type StepKey = "browse" | "contact" | "send" | "print";

const steps: { key: StepKey; icon: string }[] = [
  { key: "browse", icon: "search" },
  { key: "contact", icon: "forum" },
  { key: "send", icon: "upload_file" },
  { key: "print", icon: "print" },
];

const t = useT();
const authStore = useAuthStore();

const listPrinterTarget = computed<RouteLocationRaw>(() =>
  authStore.isAuthenticated ? { name: "printer-new" } : { name: "register" },
);
</script>

<template>
  <div class="column q-gutter-y-xl q-py-lg">
    <section class="column items-center text-center q-gutter-y-md">
      <q-icon name="view_in_ar" size="4em" color="primary" />
      <h1 class="text-h3 text-weight-bold q-my-none">{{ t("home.title") }}</h1>
      <p class="text-h6 text-weight-regular text-grey-7 q-my-none">
        {{ t("home.tagline") }}
      </p>
      <p class="text-body1 intro q-my-none">{{ t("home.intro") }}</p>
      <q-btn
        unelevated
        size="lg"
        color="primary"
        icon="print"
        :label="t('home.cta.browse')"
        :to="{ name: 'printers' }"
      />
    </section>

    <section>
      <h2 class="text-h5 text-center q-mt-none q-mb-md">
        {{ t("home.howItWorks") }}
      </h2>
      <div class="row q-col-gutter-md">
        <div
          v-for="(step, index) in steps"
          :key="step.key"
          class="col-12 col-sm-6 col-md-3"
        >
          <q-card flat bordered class="full-height">
            <q-card-section
              class="column items-center text-center q-gutter-y-sm"
            >
              <q-avatar color="primary" text-color="white" :icon="step.icon" />
              <div class="text-overline text-grey-7">{{ index + 1 }}</div>
              <div class="text-subtitle1 text-weight-medium">
                {{ t(`home.steps.${step.key}.title`) }}
              </div>
              <div class="text-body2">
                {{ t(`home.steps.${step.key}.text`) }}
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </section>

    <section>
      <q-card flat bordered>
        <q-card-section class="row items-center q-col-gutter-md">
          <div class="col-12 col-md">
            <div class="text-h6">{{ t("home.ownerTitle") }}</div>
            <div class="text-body1">{{ t("home.ownerText") }}</div>
          </div>
          <div class="col-12 col-md-auto">
            <q-btn
              outline
              color="primary"
              icon="add"
              :label="t('home.cta.listPrinter')"
              :to="listPrinterTarget"
            />
          </div>
        </q-card-section>
      </q-card>
    </section>
  </div>
</template>

<style scoped>
.intro {
  max-width: 680px;
}
</style>
