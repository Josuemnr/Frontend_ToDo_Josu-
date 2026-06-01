import { signInWithEmailAndPassword, signOut, onAuthStateChanged, User } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from './firebase';
import { http } from '@/services/api';

const TOKEN_KEY = 'firebase_token';

export async function login(email: string, password: string) {
  console.log("[Auth] Iniciando sesión con Firebase...");
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const token = await credential.user.getIdToken();
  console.log("[Auth] Firebase OK — sincronizando con backend...");

  await AsyncStorage.setItem(TOKEN_KEY, token);

  try {
    await http.post('/auth/sync', null, {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log("[API] POST /auth/sync — OK");
  } catch (syncError) {
    // Si sync falla el usuario quedaría autenticado en Firebase pero sin registro en BD,
    // lo que causaría 401 en todos los endpoints. Se cierra sesión para forzar reintento.
    console.error("[API] POST /auth/sync — FALLÓ:", syncError);
    await signOut(auth);
    await AsyncStorage.removeItem(TOKEN_KEY);
    const err = new Error('No se pudo conectar con el servidor. Verifica que el backend esté corriendo e intenta de nuevo.');
    (err as any).code = 'sync/failed';
    throw err;
  }

  return { firebaseUser: credential.user, token };
}

export async function logout() {
  console.log("[API] POST /auth/logout — revocando tokens en servidor...");
  try {
    await http.post('/auth/logout');
    console.log("[API] POST /auth/logout — OK");
  } catch (e) {
    // Si falla la revocación remota igual se cierra la sesión local
    console.warn("[API] POST /auth/logout — FALLÓ (se cierra sesión igual):", e);
  }
  await signOut(auth);
  await AsyncStorage.removeItem(TOKEN_KEY);
  console.log("[Auth] Sesión cerrada localmente");
}

export async function getStoredToken(): Promise<string | null> {
  const currentUser = auth.currentUser;
  if (currentUser) {
    const token = await currentUser.getIdToken();
    await AsyncStorage.setItem(TOKEN_KEY, token);
    return token;
  }
  return AsyncStorage.getItem(TOKEN_KEY);
}

export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
