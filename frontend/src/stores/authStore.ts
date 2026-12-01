import { ref, computed } from "vue";
import { defineStore } from "pinia";
import { AuthenticationService } from "@/api/AuthenticationService";
import { ApiError } from "@/api/ApiError";
import { TOKEN_KEY } from "@/api";
import type { AuthResponse, RegisterInput, Role } from "@/types";

const USERNAME_KEY = "username";
const ROLE_KEY = "role";

export const useAuthStore = defineStore("authStore", () => {
  const username = ref<string | null>(localStorage.getItem(USERNAME_KEY));
  const jwt = ref<string | null>(localStorage.getItem(TOKEN_KEY));
  const role = ref<Role | null>(localStorage.getItem(ROLE_KEY) as Role | null);

  const isAuthenticated = computed(() => jwt.value !== null);
  const isAdmin = computed(() => role.value === "admin");

  function applySession({ token, user }: AuthResponse) {
    jwt.value = token;
    username.value = user.username;
    role.value = user.role;
    persistState();
  }

  async function login(email: string, password: string) {
    applySession(await AuthenticationService.login(email, password));
  }

  async function register(input: RegisterInput) {
    applySession(await AuthenticationService.register(input));
  }

  async function fetchMe() {
    if (!jwt.value) return;

    try {
      const user = await AuthenticationService.me();
      username.value = user.username;
      role.value = user.role;
      persistState();
    } catch (e) {
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
        logout();
      }
    }
  }

  function save(key: string, value: string | null) {
    if (value) {
      localStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
    }
  }

  function persistState() {
    save(USERNAME_KEY, username.value);
    save(TOKEN_KEY, jwt.value);
    save(ROLE_KEY, role.value);
  }

  function logout() {
    username.value = null;
    jwt.value = null;
    role.value = null;
    persistState();
  }

  return {
    username,
    role,
    isAuthenticated,
    isAdmin,
    login,
    register,
    fetchMe,
    logout,
  };
});
