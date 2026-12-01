<script setup lang="ts">
import { computed, onBeforeMount, ref } from "vue";
import {
  onBeforeRouteUpdate,
  useRoute,
  useRouter,
  type LocationQuery,
  type LocationQueryRaw,
} from "vue-router";
import { useT } from "@/i18n";
import { PrinterService } from "@/api/PrinterService";
import {
  PRINTER_SORTS,
  type Printer,
  type PrinterQuery,
  type PrinterSort,
} from "@/types";
import PrinterCard from "@/components/PrinterCard.vue";
import LoadingSpinner from "@/components/LoadingSpinner.vue";
import Alert from "@/components/Alert.vue";

const DEFAULT_SORT: PrinterSort = "newest";

const t = useT();
const route = useRoute();
const router = useRouter();
const printers = ref<Printer[]>([]);
const total = ref(0);
const pageSize = ref(1);
const loading = ref(true);
const error = ref<string | null>(null);

/** Reads the list state from the URL, ignoring invalid values. */
function parseQuery(query: LocationQuery): PrinterQuery {
  const page = Number(query.page);
  const q = typeof query.q === "string" ? query.q.trim() : "";
  const sort = PRINTER_SORTS.find((value) => value === query.sort);
  return {
    page: Number.isInteger(page) && page > 1 ? page : 1,
    q: q || undefined,
    available: query.available === "true" ? true : undefined,
    sort: sort ?? DEFAULT_SORT,
  };
}

const current = computed(() => parseQuery(route.query));
const pageCount = computed(() =>
  Math.max(1, Math.ceil(total.value / pageSize.value)),
);
const hasFilters = computed(
  () => !!current.value.q || !!current.value.available,
);

const sortOptions = computed(() =>
  PRINTER_SORTS.map((value) => ({
    value,
    label: {
      newest: t("printers.list.sortNewest"),
      price_asc: t("printers.list.sortPriceAsc"),
      price_desc: t("printers.list.sortPriceDesc"),
    }[value],
  })),
);

/** Pushes a new list state to the URL, leaving out defaults so links stay short. */
function navigate(next: PrinterQuery) {
  const query: LocationQueryRaw = {};
  if (next.page && next.page > 1) query.page = next.page;
  if (next.q) query.q = next.q;
  if (next.available) query.available = "true";
  if (next.sort && next.sort !== DEFAULT_SORT) query.sort = next.sort;
  router.push({ name: "printers", query });
}

/** Changing a filter always goes back to the first page. */
function setFilter(change: Partial<PrinterQuery>) {
  navigate({ ...current.value, ...change, page: 1 });
}

const search = computed({
  get: () => current.value.q ?? "",
  set: (value: string | number | null) =>
    setFilter({ q: value ? String(value).trim() : undefined }),
});
const sort = computed({
  get: () => current.value.sort ?? DEFAULT_SORT,
  set: (value: PrinterSort) => setFilter({ sort: value }),
});
const onlyAvailable = computed({
  get: () => current.value.available === true,
  set: (value: boolean) => setFilter({ available: value || undefined }),
});
const page = computed({
  get: () => current.value.page ?? 1,
  set: (value: number) => navigate({ ...current.value, page: value }),
});

function clearFilters() {
  navigate({ sort: current.value.sort });
}

async function load(query: PrinterQuery) {
  loading.value = true;
  error.value = null;
  try {
    const result = await PrinterService.findAll(query);
    printers.value = result.data;
    total.value = result.total;
    pageSize.value = result.pageSize;
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    loading.value = false;
  }
}

onBeforeMount(() => load(current.value));
onBeforeRouteUpdate((to) => load(parseQuery(to.query)));
</script>

<template>
  <h1 class="text-h4 q-mt-none q-mb-md">{{ t("printers.list.title") }}</h1>

  <div class="row q-col-gutter-md items-center q-mb-lg">
    <div class="col-12 col-md-6">
      <q-input
        v-model="search"
        outlined
        dense
        clearable
        debounce="400"
        :label="t('printers.list.search')"
      >
        <template #prepend><q-icon name="search" /></template>
      </q-input>
    </div>
    <div class="col-12 col-sm-6 col-md-3">
      <q-select
        v-model="sort"
        outlined
        dense
        emit-value
        map-options
        :options="sortOptions"
        :label="t('printers.list.sort')"
      />
    </div>
    <div class="col-12 col-sm-6 col-md-3">
      <q-toggle
        v-model="onlyAvailable"
        :label="t('printers.list.onlyAvailable')"
      />
    </div>
  </div>

  <LoadingSpinner v-if="loading" />
  <Alert v-else-if="error" :message="error" @dismiss="error = null" />
  <div
    v-else-if="printers.length === 0"
    class="column items-center q-py-xl text-grey"
  >
    <q-icon name="search_off" size="3em" />
    <p class="text-subtitle1 q-mt-sm">{{ t("printers.list.empty") }}</p>
    <q-btn
      v-if="hasFilters"
      flat
      no-caps
      color="primary"
      :label="t('printers.list.clearFilters')"
      @click="clearFilters"
    />
  </div>
  <template v-else>
    <div class="row q-col-gutter-md">
      <div
        v-for="printer of printers"
        :key="printer.id"
        class="col-12 col-sm-6 col-md-4 col-lg-3"
      >
        <PrinterCard v-bind="printer" />
      </div>
    </div>
    <div v-if="pageCount > 1" class="flex flex-center q-mt-lg">
      <q-pagination
        v-model="page"
        :max="pageCount"
        :max-pages="7"
        direction-links
        boundary-links
      />
    </div>
  </template>
</template>
