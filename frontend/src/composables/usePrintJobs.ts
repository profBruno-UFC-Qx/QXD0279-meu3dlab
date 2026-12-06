import { computed, onBeforeMount, ref } from "vue";
import { useQuasar } from "quasar";
import {
  onBeforeRouteUpdate,
  useRoute,
  useRouter,
  type LocationQuery,
} from "vue-router";
import { ApiError } from "@/api/ApiError";
import { useT } from "@/i18n";
import type { ListQuery, Paginated, PrintJob } from "@/types";
import {
  parseListQuery,
  sortToRouteQuery,
  toTablePagination,
  type TableRequest,
} from "@/utils/table-sort";

type JobAction = {
  title: string;
  message: string;
  color: string;
  success: string;
  run: () => Promise<unknown>;
};

/**
 * A page of print jobs that follows `?page=&sortBy=&order=` in the URL, and the confirmed
 * actions on its rows. `sortFields` are the columns the list can be sorted by.
 */
export function usePrintJobs<F extends string>(
  sortFields: readonly F[],
  fetchPage: (query: ListQuery<F>) => Promise<Paginated<PrintJob>>,
) {
  const t = useT();
  const $q = useQuasar();
  const route = useRoute();
  const router = useRouter();
  const jobs = ref<PrintJob[]>([]);
  const page = ref(1);
  const pageCount = ref(1);
  // Bound with v-model:pagination so q-table follows our sort (see utils/table-sort.ts).
  const tablePagination = ref(toTablePagination({}, 0));
  const loading = ref(true);
  const error = ref<string | null>(null);
  const isEmptyPage = computed(() => jobs.value.length === 0 && page.value > 1);

  async function loadJobs(routeQuery: LocationQuery) {
    const query = parseListQuery(routeQuery, sortFields);
    tablePagination.value = toTablePagination(
      query,
      tablePagination.value.rowsNumber ?? 0,
    );
    loading.value = true;
    error.value = null;
    try {
      const result = await fetchPage(query);
      jobs.value = result.data;
      page.value = result.page;
      tablePagination.value = toTablePagination(query, result.total);
      pageCount.value = Math.max(1, Math.ceil(result.total / result.pageSize));
    } catch (e) {
      error.value = (e as Error).message;
    } finally {
      loading.value = false;
    }
  }

  function goToPage(target: number) {
    router.push({
      query: { ...route.query, page: target > 1 ? target : undefined },
    });
  }

  function onSort(request: TableRequest) {
    router.push({ query: { ...route.query, ...sortToRouteQuery(request) } });
  }

  async function runAction(action: JobAction) {
    $q.loading.show();
    try {
      await action.run();
      $q.notify({ type: "positive", message: action.success });
    } catch (e) {
      $q.notify({
        type: "negative",
        message:
          e instanceof ApiError && [403, 404, 409].includes(e.status)
            ? t("printJobs.conflict")
            : (e as Error).message,
      });
    } finally {
      $q.loading.hide();
    }
    // Also after an error: the other person may have changed the job.
    await loadJobs(route.query);
    if (isEmptyPage.value) goToPage(page.value - 1);
  }

  function confirmAction(action: JobAction) {
    $q.dialog({
      title: action.title,
      message: action.message,
      cancel: { label: t("common.back"), flat: true },
      ok: { label: action.title, color: action.color },
      persistent: true,
    }).onOk(() => runAction(action));
  }

  onBeforeMount(() => loadJobs(route.query));
  onBeforeRouteUpdate((to) => loadJobs(to.query));

  return {
    jobs,
    page,
    pageCount,
    tablePagination,
    loading,
    error,
    goToPage,
    onSort,
    confirmAction,
  };
}
