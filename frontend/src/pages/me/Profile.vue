<script setup lang="ts">
import { computed, onBeforeMount, ref } from "vue";
import { useI18n } from "vue-i18n";
import { mdiWhatsapp } from "@quasar/extras/mdi-v7";
import { useT } from "@/i18n";
import { AuthenticationService } from "@/api/AuthenticationService";
import type { User } from "@/types";
import { formatDate, formatPhone } from "@/utils/format";
import LoadingSpinner from "@/components/LoadingSpinner.vue";
import Alert from "@/components/Alert.vue";
import MyPrintersTable from "@/components/MyPrintersTable.vue";

const t = useT();
const { locale } = useI18n();
const user = ref<User | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

const memberSince = computed(() =>
  user.value ? formatDate(user.value.createdAt, locale.value) : "",
);

async function loadUser() {
  loading.value = true;
  error.value = null;
  try {
    user.value = await AuthenticationService.me();
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    loading.value = false;
  }
}

onBeforeMount(loadUser);
</script>

<template>
  <h1 class="text-h5 q-mt-none q-mb-md">{{ t("profile.title") }}</h1>

  <Alert
    v-if="error"
    :message="error"
    class="q-mb-md"
    @dismiss="error = null"
  />
  <LoadingSpinner v-if="loading" />

  <q-card v-else-if="user" flat bordered class="q-mb-lg">
    <q-card-section class="row items-center no-wrap">
      <q-avatar
        size="64px"
        color="primary"
        text-color="white"
        icon="person"
        class="q-mr-md"
      />
      <div class="col">
        <div class="row items-center q-gutter-sm">
          <span class="text-h6">{{ user.username }}</span>
          <q-badge
            :color="user.role === 'admin' ? 'deep-purple' : 'primary'"
            :label="t(`profile.roles.${user.role}`)"
          />
        </div>
        <div class="text-body2">
          <q-icon name="mail" class="q-mr-xs" />
          {{ user.email }}
        </div>
        <div class="text-body2">
          <q-icon :name="mdiWhatsapp" class="q-mr-xs" />
          {{ formatPhone(user.phone) }}
        </div>
        <div class="text-body2 text-grey">
          <q-icon name="event" class="q-mr-xs" />
          {{ t("profile.memberSince", { date: memberSince }) }}
        </div>
      </div>
    </q-card-section>
  </q-card>

  <MyPrintersTable />
</template>
