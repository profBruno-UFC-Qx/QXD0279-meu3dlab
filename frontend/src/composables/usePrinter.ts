import { ref } from "vue";
import { useRouter } from "vue-router";
import type { Printer } from "@/types";
import { PrinterService } from "@/api/PrinterService";
import { ApiError } from "@/api/ApiError";

/** Loads one printer; a 404 sends the user to the not-found page. */
export function usePrinter() {
  const router = useRouter();
  const printer = ref<Printer | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function loadPrinter(id: string) {
    loading.value = true;
    error.value = null;
    try {
      printer.value = await PrinterService.findById(id);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        await router.replace({ name: "not-found" });
      } else {
        error.value = (e as Error).message;
      }
    } finally {
      loading.value = false;
    }
  }

  return { printer, loading, error, loadPrinter };
}
