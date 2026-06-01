import { http } from "@/services/api";
import { CreateTodoDto, Todo, UpdateTodoDto } from "@/types/Todo";

export async function getTodos(): Promise<Todo[]> {
  console.log("[API] GET /todos — cargando tareas...");
  const response = await http.get<Todo[]>("/todos");
  console.log(`[API] GET /todos — OK (${response.data.length} tareas)`);
  return response.data;
}

export async function createTodo(data: CreateTodoDto): Promise<Todo> {
  console.log("[API] POST /todos — creando tarea:", data);
  const response = await http.post<Todo>("/todos", data);
  console.log("[API] POST /todos — OK:", response.data);
  return response.data;
}

export async function updateTodo(id: string, data: UpdateTodoDto): Promise<Todo> {
  console.log(`[API] PUT /todos/${id} — editando tarea:`, data);
  const response = await http.put<Todo>(`/todos/${id}`, data);
  console.log(`[API] PUT /todos/${id} — OK:`, response.data);
  return response.data;
}

export async function completeTodo(id: string): Promise<Todo> {
  console.log(`[API] PATCH /todos/${id}/complete — alternando estado...`);
  const response = await http.patch<Todo>(`/todos/${id}/complete`);
  console.log(`[API] PATCH /todos/${id}/complete — OK (completed: ${response.data.completed})`);
  return response.data;
}

export async function deleteTodo(id: string): Promise<void> {
  console.log(`[API] DELETE /todos/${id} — eliminando tarea...`);
  await http.delete(`/todos/${id}`);
  console.log(`[API] DELETE /todos/${id} — OK`);
}

export async function searchTodos(q: string): Promise<Todo[]> {
  console.log(`[API] GET /todos?q=${q} — buscando tareas...`);
  const response = await http.get<Todo[]>("/todos", { params: { q } });
  console.log(`[API] GET /todos?q=${q} — OK (${response.data.length} resultados)`);
  return response.data;
}
