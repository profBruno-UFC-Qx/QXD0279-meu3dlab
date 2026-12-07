<script setup lang="ts">
import { ref } from "vue";
import { useQuasar, type ValidationRule } from "quasar";
import { mdiWhatsapp } from "@quasar/extras/mdi-v7";
import { useRouter } from "vue-router";
import { useT } from "@/i18n";
import { ApiError } from "@/api/ApiError";
import { useAuthStore } from "@/stores/authStore";
import Alert from "@/components/Alert.vue";
import {
  email as emailRule,
  maxLength,
  minLength,
  phone as phoneRule,
  required,
} from "@/utils/validation";

const t = useT();
const $q = useQuasar();
const router = useRouter();
const authStore = useAuthStore();
const username = ref("");
const email = ref("");
const phone = ref("");
const password = ref("");
const confirmPassword = ref("");
const error = ref("");
const loading = ref(false);
const showPassword = ref(false);

const matchesPassword: ValidationRule = (val) =>
  val === password.value || t("validation.passwordMismatch");

async function submit() {
  error.value = "";
  loading.value = true;
  try {
    await authStore.register({
      username: username.value,
      email: email.value,
      phone: phone.value,
      password: password.value,
    });
    $q.notify({ type: "positive", message: t("auth.register.success") });
    router.push({ name: "home" });
  } catch (e) {
    error.value =
      e instanceof ApiError && e.status === 409
        ? t("auth.register.conflict")
        : (e as Error).message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="row justify-center q-py-lg">
    <q-card flat bordered class="auth-card">
      <q-card-section class="text-center">
        <q-icon name="person_add" size="2.5em" color="primary" />
        <h1 class="text-h5 q-mt-sm q-mb-none">
          {{ t("auth.register.title") }}
        </h1>
      </q-card-section>

      <q-card-section>
        <Alert
          v-if="error"
          :message="error"
          class="q-mb-md"
          @dismiss="error = ''"
        />
        <q-form @submit="submit">
          <q-input
            v-model="username"
            outlined
            :label="t('auth.register.username')"
            autocomplete="username"
            lazy-rules
            :rules="[required, minLength(3), maxLength(50)]"
            :disable="loading"
          >
            <template #prepend><q-icon name="person" /></template>
          </q-input>
          <q-input
            v-model="email"
            outlined
            type="email"
            :label="t('auth.register.email')"
            autocomplete="email"
            lazy-rules
            :rules="[required, emailRule]"
            :disable="loading"
          >
            <template #prepend><q-icon name="mail" /></template>
          </q-input>
          <q-input
            v-model="phone"
            outlined
            type="tel"
            mask="(##) #####-####"
            unmasked-value
            :label="t('auth.register.phone')"
            :hint="t('auth.register.phoneHint')"
            autocomplete="tel-national"
            lazy-rules
            :rules="[required, phoneRule]"
            :disable="loading"
          >
            <template #prepend><q-icon :name="mdiWhatsapp" /></template>
          </q-input>
          <q-input
            v-model="password"
            outlined
            :type="showPassword ? 'text' : 'password'"
            :label="t('auth.register.password')"
            autocomplete="new-password"
            lazy-rules
            :rules="[required, minLength(6), maxLength(72)]"
            :disable="loading"
          >
            <template #prepend><q-icon name="key" /></template>
            <template #append>
              <q-btn
                flat
                round
                dense
                :icon="showPassword ? 'visibility_off' : 'visibility'"
                :aria-label="
                  showPassword
                    ? t('auth.login.hidePassword')
                    : t('auth.login.showPassword')
                "
                @click="showPassword = !showPassword"
              />
            </template>
          </q-input>
          <q-input
            v-model="confirmPassword"
            outlined
            :type="showPassword ? 'text' : 'password'"
            :label="t('auth.register.confirmPassword')"
            autocomplete="new-password"
            lazy-rules
            :rules="[required, matchesPassword]"
            :disable="loading"
          >
            <template #prepend><q-icon name="key" /></template>
          </q-input>
          <q-btn
            type="submit"
            color="primary"
            :label="t('auth.register.submit')"
            class="full-width q-mt-sm"
            :loading="loading"
          >
            <template #loading>
              <q-spinner class="on-left" />
              {{ t("auth.register.submitting") }}
            </template>
          </q-btn>
        </q-form>
      </q-card-section>

      <q-separator />

      <q-card-section class="text-center">
        {{ t("auth.register.hasAccount") }}
        <q-btn
          flat
          dense
          no-caps
          color="primary"
          :label="t('auth.register.login')"
          :to="{ name: 'login' }"
        />
      </q-card-section>
    </q-card>
  </div>
</template>

<style scoped>
.auth-card {
  width: 100%;
  max-width: 400px;
}
</style>
