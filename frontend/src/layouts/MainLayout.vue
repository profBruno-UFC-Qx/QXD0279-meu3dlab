<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { availableLocales, setLocale, useT } from '@/i18n'
import { useAuthStore } from '@/stores/authStore'

const t = useT()
const { locale } = useI18n()
const router = useRouter()
const authStore = useAuthStore()

function logout() {
  authStore.logout()
  router.push({ name: 'home' })
}
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-dark text-white">
      <q-toolbar class="page-width">
        <q-btn
          flat
          no-caps
          icon="view_in_ar"
          :label="t('app.name')"
          class="text-weight-bold"
          :to="{ name: 'home' }"
        />

        <q-btn flat no-caps icon="print" :label="t('nav.printers')" :to="{ name: 'printers' }" />

        <q-space />

        <q-btn
          flat
          round
          :icon="$q.dark.isActive ? 'light_mode' : 'dark_mode'"
          :aria-label="$q.dark.isActive ? t('nav.useLightTheme') : t('nav.useDarkTheme')"
          @click="$q.dark.toggle()"
        />

        <q-btn-dropdown flat no-caps icon="translate" :aria-label="t('nav.language')">
          <q-list>
            <q-item
              v-for="code in availableLocales"
              :key="code"
              clickable
              v-close-popup
              :active="code === locale"
              @click="setLocale(code)"
            >
              <q-item-section>{{ t(`languages.${code}`) }}</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>

        <q-btn-dropdown
          v-if="authStore.isAuthenticated"
          flat
          no-caps
          icon="account_circle"
          :label="authStore.username ?? ''"
        >
          <q-list>
            <q-item clickable v-close-popup :to="{ name: 'my-printers' }">
              <q-item-section avatar><q-icon name="print" /></q-item-section>
              <q-item-section>{{ t('nav.myPrinters') }}</q-item-section>
            </q-item>
            <q-item clickable v-close-popup :to="{ name: 'my-jobs' }">
              <q-item-section avatar><q-icon name="receipt_long" /></q-item-section>
              <q-item-section>{{ t('nav.myJobs') }}</q-item-section>
            </q-item>
            <q-item v-if="authStore.isAdmin" clickable v-close-popup :to="{ name: 'admin' }">
              <q-item-section avatar><q-icon name="admin_panel_settings" /></q-item-section>
              <q-item-section>{{ t('nav.admin') }}</q-item-section>
            </q-item>
            <q-separator />
            <q-item clickable v-close-popup @click="logout">
              <q-item-section avatar><q-icon name="logout" /></q-item-section>
              <q-item-section>{{ t('nav.logout') }}</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
        <q-btn v-else flat no-caps icon="login" :label="t('nav.login')" :to="{ name: 'login' }" />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <q-page padding>
        <div class="page-width">
          <RouterView />
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<style scoped>
.page-width {
  width: 100%;
  max-width: 1140px;
  margin: 0 auto;
}
</style>
