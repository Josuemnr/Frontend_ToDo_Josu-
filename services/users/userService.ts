import { http } from '@/services/api';
import { UserProfile } from '@/types/User';

export async function getProfile(): Promise<UserProfile> {
  console.log("[API] GET /users/me — cargando perfil...");
  const response = await http.get<UserProfile>('/users/me');
  console.log("[API] GET /users/me — OK:", response.data);
  return response.data;
}
