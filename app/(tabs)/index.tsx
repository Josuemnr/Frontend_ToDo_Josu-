import { useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { TaskItem } from "@/components/TaskItem/TaskItem";
import { Box } from "@/components/ui/box";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { auth } from "@/services/auth/firebase";
import { logout } from "@/services/auth/authService";
import {
  completeTodo,
  createTodo,
  deleteTodo,
  getTodos,
  updateTodo,
} from "@/services/todos/todoService";
import { Todo } from "@/types/Todo";
import { useAppTheme, DARK, LIGHT } from "@/contexts/AppThemeContext";

type EditingTodo = { id: string; title: string; description: string; completed: boolean };

function ProgressCard({ todos }: { todos: Todo[] }) {
  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const pending = total - completed;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  if (total === 0) return null;

  return (
    <Box className="bg-blue-600 rounded-2xl p-4 mb-4">
      <Box className="flex-row justify-between mb-3">
        <Box className="items-center">
          <Text className="text-white text-2xl font-bold">{total}</Text>
          <Text className="text-blue-200 text-xs">Total</Text>
        </Box>
        <Box className="items-center">
          <Text className="text-white text-2xl font-bold">{completed}</Text>
          <Text className="text-blue-200 text-xs">Completadas</Text>
        </Box>
        <Box className="items-center">
          <Text className="text-white text-2xl font-bold">{pending}</Text>
          <Text className="text-blue-200 text-xs">Pendientes</Text>
        </Box>
        <Box className="items-center">
          <Text className="text-white text-2xl font-bold">{pct}%</Text>
          <Text className="text-blue-200 text-xs">Progreso</Text>
        </Box>
      </Box>

      <View className="h-2 bg-blue-400 rounded-full overflow-hidden">
        <View className="h-2 bg-white rounded-full" style={{ width: `${pct}%` }} />
      </View>

      {pct === 100 && (
        <Text className="text-white text-xs text-center mt-2 font-semibold">
          ¡Completaste todas tus tareas!
        </Text>
      )}
    </Box>
  );
}

export default function HomeScreen() {
  const { isDark, toggleTheme } = useAppTheme();
  const t = isDark ? DARK : LIGHT;

  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [createVisible, setCreateVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const [editVisible, setEditVisible] = useState(false);
  const [editing, setEditing] = useState<EditingTodo | null>(null);
  const [saving, setSaving] = useState(false);

  const username = auth.currentUser?.email?.split("@")[0] ?? "Usuario";

  // MOCK: simula error en la primera carga para demostrar el manejo de errores
  const mockErrorShown = useRef(false);

  const loadTodos = async (fromRefresh = false) => {
    try {
      setError(null);
      if (fromRefresh) setLoading(true);

      if (!mockErrorShown.current) {
        mockErrorShown.current = true;
        await new Promise((r) => setTimeout(r, 800));
        throw new Error('Error al cargar tareas, vuelve a intentarlo');
      }

      const data = await getTodos();
      setTodos(data);
    } catch (err: any) {
      setError(err?.message ?? "No se pudieron cargar las tareas");
      setTodos([]);
    } finally {
      if (fromRefresh) setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await loadTodos();
      setLoading(false);
    };
    init();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTodos();
    setRefreshing(false);
  };

  const handleToggle = async (id: string) => {
    try {
      const updated = await completeTodo(id);
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: updated.completed } : t))
      );
    } catch (err: any) {
      Alert.alert("Error", err?.message ?? "No se pudo actualizar la tarea");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      Alert.alert("Error", err?.message ?? "No se pudo eliminar la tarea");
    }
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const todo = await createTodo({
        title: newTitle.trim(),
        description: newDescription.trim(),
      });
      setTodos((prev) => [todo, ...prev]);
      setNewTitle("");
      setNewDescription("");
      setCreateVisible(false);
    } catch (err: any) {
      Alert.alert("Error al crear", err?.message ?? "Intenta de nuevo");
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (task: EditingTodo) => {
    setEditing({ ...task });
    setEditVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    try {
      const updated = await updateTodo(editing.id, {
        title: editing.title.trim(),
        description: editing.description.trim(),
        completed: editing.completed,
      });
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setEditVisible(false);
      setEditing(null);
    } catch (err: any) {
      Alert.alert("Error al guardar", err?.message ?? "Intenta de nuevo");
    } finally {
      setSaving(false);
    }
  };

  // Estilos de inputs y modales reutilizables
  const inputStyle = {
    borderColor: t.border,
    backgroundColor: t.cardAlt,
    color: t.text,
  };

  const modalCardStyle = {
    backgroundColor: t.card,
    borderTopColor: t.border,
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: t.bg }}>
      <Box className="flex-1 p-4">
        {/* Header */}
        <Box className="flex-row justify-between items-center mb-1">
          <Box>
            <Text className="text-sm" style={{ color: t.textMuted }}>Bienvenido,</Text>
            <Text className="text-2xl font-bold capitalize" style={{ color: t.text }}>{username}</Text>
          </Box>

          <Box className="flex-row items-center gap-2">
            {/* Toggle dark/light */}
            <TouchableOpacity
              onPress={toggleTheme}
              className="w-9 h-9 rounded-full items-center justify-center"
              style={{
                backgroundColor: isDark ? DARK.card : '#F3F4F6',
                borderWidth: 1,
                borderColor: isDark ? DARK.border : '#E5E7EB',
              }}
            >
              <Ionicons
                name={isDark ? "sunny" : "moon"}
                size={16}
                color={isDark ? DARK.accent : '#6B7280'}
              />
            </TouchableOpacity>

            {/* Salir */}
            <TouchableOpacity
              onPress={logout}
              className="border px-3 py-1.5 rounded-xl"
              style={{
                backgroundColor: isDark ? 'transparent' : '#FEF2F2',
                borderColor: isDark ? '#7F1D1D' : '#FECACA',
              }}
            >
              <Text className="text-sm font-medium" style={{ color: isDark ? '#FCA5A5' : '#EF4444' }}>
                Salir
              </Text>
            </TouchableOpacity>
          </Box>
        </Box>

        <Box className="h-px my-3" style={{ backgroundColor: t.separator }} />

        {loading && (
          <Box className="flex-1 items-center justify-center">
            <Spinner size="large" color={isDark ? DARK.accent : 'grey'} />
          </Box>
        )}

        {!loading && error && (
          <Box className="flex-1 items-center justify-center">
            <Text className="text-center mb-3" style={{ color: t.error }}>{error}</Text>
            <Pressable
              onPress={() => loadTodos(true)}
              className="px-5 py-2 rounded-xl"
              style={{ backgroundColor: isDark ? DARK.accentDim : '#2563EB' }}
            >
              <Text className="text-white font-semibold">Reintentar</Text>
            </Pressable>
          </Box>
        )}

        {!loading && !error && (
          <>
            <ProgressCard todos={todos} />

            {todos.length === 0 && (
              <Box className="flex-1 items-center justify-center">
                <Text className="font-semibold text-lg" style={{ color: t.textMuted }}>
                  Sin tareas aún
                </Text>
                <Text className="text-center text-sm mt-1" style={{ color: t.textMuted }}>
                  Pulsa el botón + para crear tu primera tarea
                </Text>
              </Box>
            )}

            {todos.length > 0 && (
              <FlatList
                data={todos}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TaskItem
                    task={item}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                    onEdit={openEdit}
                  />
                )}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                keyboardShouldPersistTaps="handled"
              />
            )}
          </>
        )}
      </Box>

      {/* FAB */}
      <Pressable
        onPress={() => setCreateVisible(true)}
        className="absolute bottom-8 right-6 w-14 h-14 rounded-full items-center justify-center"
        style={{
          backgroundColor: isDark ? DARK.accentDim : '#2563EB',
          shadowColor: isDark ? DARK.accent : '#2563EB',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isDark ? 0.6 : 0.3,
          shadowRadius: isDark ? 12 : 6,
          elevation: isDark ? 10 : 6,
        }}
      >
        <Text className="text-white text-3xl leading-none">+</Text>
      </Pressable>

      {/* Modal: Crear tarea */}
      <Modal visible={createVisible} transparent animationType="slide" onRequestClose={() => setCreateVisible(false)}>
        <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View className="rounded-t-2xl p-6" style={[modalCardStyle, { borderTopWidth: 1 }]}>
            <Text className="text-lg font-bold mb-4" style={{ color: t.text }}>Nueva tarea</Text>
            <TextInput
              placeholder="Título *"
              placeholderTextColor={t.textMuted}
              value={newTitle}
              onChangeText={setNewTitle}
              className="rounded-xl px-4 py-3 mb-3 text-base border"
              style={inputStyle}
            />
            <TextInput
              placeholder="Descripción (opcional)"
              placeholderTextColor={t.textMuted}
              value={newDescription}
              onChangeText={setNewDescription}
              className="rounded-xl px-4 py-3 mb-5 text-base border"
              style={inputStyle}
              multiline
            />
            <Box className="flex-row gap-3">
              <Pressable
                onPress={() => { setCreateVisible(false); setNewTitle(""); setNewDescription(""); }}
                className="flex-1 rounded-xl py-3 items-center border"
                style={{ borderColor: t.border }}
              >
                <Text style={{ color: t.textMuted }}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={handleCreate}
                disabled={creating || !newTitle.trim()}
                className="flex-1 rounded-xl py-3 items-center"
                style={{ backgroundColor: creating || !newTitle.trim() ? (isDark ? '#005E78' : '#93C5FD') : (isDark ? DARK.accentDim : '#2563EB') }}
              >
                {creating ? <Spinner size="small" color="white" /> : <Text className="text-white font-semibold">Crear</Text>}
              </Pressable>
            </Box>
          </View>
        </View>
      </Modal>

      {/* Modal: Editar tarea */}
      <Modal visible={editVisible} transparent animationType="slide" onRequestClose={() => setEditVisible(false)}>
        <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View className="rounded-t-2xl p-6" style={[modalCardStyle, { borderTopWidth: 1 }]}>
            <Text className="text-lg font-bold mb-4" style={{ color: t.text }}>Editar tarea</Text>
            <TextInput
              placeholder="Título *"
              placeholderTextColor={t.textMuted}
              value={editing?.title ?? ""}
              onChangeText={(v) => setEditing((prev) => prev ? { ...prev, title: v } : prev)}
              className="rounded-xl px-4 py-3 mb-3 text-base border"
              style={inputStyle}
            />
            <TextInput
              placeholder="Descripción (opcional)"
              placeholderTextColor={t.textMuted}
              value={editing?.description ?? ""}
              onChangeText={(v) => setEditing((prev) => prev ? { ...prev, description: v } : prev)}
              className="rounded-xl px-4 py-3 mb-5 text-base border"
              style={inputStyle}
              multiline
            />
            <Box className="flex-row gap-3">
              <Pressable
                onPress={() => { setEditVisible(false); setEditing(null); }}
                className="flex-1 rounded-xl py-3 items-center border"
                style={{ borderColor: t.border }}
              >
                <Text style={{ color: t.textMuted }}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveEdit}
                disabled={saving}
                className="flex-1 rounded-xl py-3 items-center"
                style={{ backgroundColor: isDark ? DARK.accentDim : '#2563EB' }}
              >
                {saving ? <Spinner size="small" color="white" /> : <Text className="text-white font-semibold">Guardar</Text>}
              </Pressable>
            </Box>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
