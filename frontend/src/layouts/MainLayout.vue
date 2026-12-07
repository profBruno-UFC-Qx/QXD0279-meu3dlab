<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { availableLocales, setLocale, useT } from "@/i18n";
import { PrinterService } from "@/api/PrinterService";
import { useAuthStore } from "@/stores/authStore";

const t = useT();
const { locale } = useI18n();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

/** Route names owned by each top-bar entry, used to show which one is selected. */
const NAV_SECTIONS = {
  home: ["home"],
  printers: ["printers", "printer-detail"],
  account: [
    "profile",
    "my-printers",
    "printer-new",
    "printer-edit",
    "my-jobs",
    "received-jobs",
    "admin",
  ],
  login: ["login", "register"],
} as const satisfies Record<string, readonly string[]>;

type NavSection = keyof typeof NAV_SECTIONS;

function isActive(section: NavSection): boolean {
  const names: readonly string[] = NAV_SECTIONS[section];
  return names.includes(String(route.name));
}

/** Only users with a printer receive orders. */
const hasPrinters = ref(false);

async function loadHasPrinters() {
  const { username } = authStore;
  if (!authStore.isAuthenticated) return;
  try {
    const { total } = await PrinterService.findMine();
    // Ignore the answer if the user logged out meanwhile.
    if (authStore.username === username) hasPrinters.value = total > 0;
  } catch {
    // Keep the last known value: the menu must work without this request.
  }
}

watch(
  () => authStore.username,
  () => {
    hasPrinters.value = false;
    loadHasPrinters();
  },
  { immediate: true },
);

function logout() {
  authStore.logout();
  router.push({ name: "home" });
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
          :class="{ 'nav-active': isActive('home') }"
          :aria-current="isActive('home') ? 'page' : undefined"
          :to="{ name: 'home' }"
        />

        <q-btn
          flat
          no-caps
          icon="print"
          :label="t('nav.printers')"
          :class="{ 'nav-active': isActive('printers') }"
          :aria-current="isActive('printers') ? 'page' : undefined"
          :to="{ name: 'printers' }"
        />

        <q-space />

        <q-btn
          flat
          round
          :icon="$q.dark.isActive ? 'light_mode' : 'dark_mode'"
          :aria-label="
            $q.dark.isActive ? t('nav.useLightTheme') : t('nav.useDarkTheme')
          "
          @click="$q.dark.toggle()"
        />

        <q-btn-dropdown
          flat
          no-caps
          icon="translate"
          :aria-label="t('nav.language')"
        >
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
          :class="{ 'nav-active': isActive('account') }"
          :aria-current="isActive('account') ? 'page' : undefined"
          @before-show="loadHasPrinters"
        >
          <q-list>
            <q-item
              clickable
              v-close-popup
              :to="{ name: 'profile' }"
              active-class="text-primary text-weight-bold"
            >
              <q-item-section avatar><q-icon name="person" /></q-item-section>
              <q-item-section>{{ t("nav.profile") }}</q-item-section>
            </q-item>
            <q-item
              clickable
              v-close-popup
              :to="{ name: 'my-jobs' }"
              active-class="text-primary text-weight-bold"
            >
              <q-item-section avatar
                ><q-icon name="receipt_long"
              /></q-item-section>
              <q-item-section>{{ t("nav.myJobs") }}</q-item-section>
            </q-item>
            <q-item
              v-if="hasPrinters"
              clickable
              v-close-popup
              :to="{ name: 'received-jobs' }"
              active-class="text-primary text-weight-bold"
            >
              <q-item-section avatar><q-icon name="inbox" /></q-item-section>
              <q-item-section>{{ t("nav.receivedJobs") }}</q-item-section>
            </q-item>
            <q-item
              v-if="authStore.isAdmin"
              clickable
              v-close-popup
              :to="{ name: 'admin' }"
              active-class="text-primary text-weight-bold"
            >
              <q-item-section avatar
                ><q-icon name="admin_panel_settings"
              /></q-item-section>
              <q-item-section>{{ t("nav.admin") }}</q-item-section>
            </q-item>
            <q-separator />
            <q-item clickable v-close-popup @click="logout">
              <q-item-section avatar><q-icon name="logout" /></q-item-section>
              <q-item-section>{{ t("nav.logout") }}</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
        <q-btn
          v-else
          flat
          no-caps
          icon="login"
          :label="t('nav.login')"
          :class="{ 'nav-active': isActive('login') }"
          :aria-current="isActive('login') ? 'page' : undefined"
          :to="{ name: 'login' }"
        />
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

/* Top-bar entry of the current page: tab-like underline (header is always bg-dark). */
.nav-active {
  box-shadow: inset 0 -3px 0 currentColor;
  background: rgba(255, 255, 255, 0.12);
}
</style>
