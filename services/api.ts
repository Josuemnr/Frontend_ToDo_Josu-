import { auth } from "@/services/auth/firebase";
import axios, { AxiosError } from "axios";
import { signOut } from "firebase/auth";

const BASE_URL = `${process.env.EXPO_PUBLIC_API_URL}`;

export const http = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

http.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => {
    console.log(`[HTTP] ${response.config.method?.toUpperCase()} ${response.config.url} → ${response.status}`);
    return response;
  },
  async (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url ?? "";

    if (!error.response) {
      console.error(`[HTTP] Sin respuesta del servidor — ${url}`);
      throw new Error("No se pudo conectar con el servidor. Verifica tu conexión.");
    }

    console.error(`[HTTP] ${error.config?.method?.toUpperCase()} ${url} → ${status}`);

    if (status === 401) {
      await signOut(auth);
      throw new Error("Tu sesión expiró. Vuelve a iniciar sesión.");
    }

    if (status === 403) {
      throw new Error("No tienes permiso para realizar esta acción.");
    }

    if (status === 404) {
      throw new Error("El recurso solicitado no existe.");
    }

    if (status && status >= 500) {
      throw new Error("Error interno del servidor. Intenta más tarde.");
    }

    throw error;
  }
);
