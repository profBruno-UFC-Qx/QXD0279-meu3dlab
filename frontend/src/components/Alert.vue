<script setup lang="ts">
import { computed } from "vue";
import { useT } from "@/i18n";
import { AlertType } from "@/types";

const props = withDefaults(
  defineProps<{ message: string; type?: AlertType }>(),
  {
    type: AlertType.Danger,
  },
);

const t = useT();

const emit = defineEmits<{ (e: "dismiss"): void }>();

const icons: Record<AlertType, string> = {
  [AlertType.Danger]: "error",
  [AlertType.Warning]: "warning",
  [AlertType.Success]: "check_circle",
};
const icon = computed(() => icons[props.type]);
const ink = computed(() =>
  props.type === AlertType.Warning ? "text-dark" : "text-white",
);
</script>

<template>
  <q-banner
    rounded
    role="alert"
    class="relative-position q-pr-xl"
    :class="[`bg-${props.type}`, ink]"
  >
    <template #avatar>
      <q-icon :name="icon" />
    </template>
    {{ props.message }}
    <q-btn
      flat
      round
      dense
      size="sm"
      icon="close"
      :aria-label="t('common.close')"
      class="absolute-top-right q-ma-xs"
      @click="emit('dismiss')"
    />
  </q-banner>
</template>
