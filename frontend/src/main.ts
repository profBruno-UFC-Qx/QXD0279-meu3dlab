import { createApp } from "vue";
import { createPinia } from "pinia";
import { Quasar, Notify, Dialog, Loading } from "quasar";
import "@quasar/extras/material-icons/material-icons.css";
import "quasar/src/css/index.sass";
import "./css/app.css";
import { i18n, setLocale } from "./i18n";
import { router } from "./router";
import App from "./App.vue";

const app = createApp(App);
app.use(Quasar, {
  plugins: { Notify, Dialog, Loading },
  config: { dark: "auto" },
});
app.use(i18n);
app.use(createPinia());
app.use(router);

// Apply the initial locale (from localStorage or src/i18n/config.json) to Quasar and <html lang>.
setLocale(i18n.global.locale.value);
app.mount("#app");
