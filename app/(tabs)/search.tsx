import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskItem } from '@/components/TaskItem/TaskItem';
import { Box } from '@/components/ui/box';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { completeTodo, deleteTodo, searchTodos } from '@/services/todos/todoService';
import { Todo } from '@/types/Todo';
import { useAppTheme, DARK, LIGHT } from '@/contexts/AppThemeContext';

const DEBOUNCE_MS = 400;

export default function SearchScreen() {
  const { isDark } = useAppTheme();
  const t = isDark ? DARK : LIGHT;

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const q = query.trim();

    if (!q) {
      setResults([]);
      setSearched(false);
      setLoading(false);
      return;
    }

    // Mínimo 2 caracteres para evitar búsquedas demasiado amplias
    if (q.length < 2) {
      setResults([]);
      setSearched(false);
      return;
    }

    setLoading(true);

    debounceRef.current = setTimeout(async () => {
      try {
        setSearched(true);
        const data = await searchTodos(q);
        setResults(data);
      } catch (err: any) {
        Alert.alert('Error', err?.message ?? 'No se pudo realizar la búsqueda');
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const handleToggle = async (id: string) => {
    try {
      const updated = await completeTodo(id);
      setResults((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: updated.completed } : t))
      );
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'No se pudo actualizar');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTodo(id);
      setResults((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'No se pudo eliminar');
    }
  };

  const q = query.trim();
  const showMinHint = q.length === 1;
  const showEmpty = !loading && searched && results.length === 0;
  const showPrompt = !loading && !searched && q.length === 0;

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: t.bg }}>
      <Box className="flex-1 p-4">
        <Text className="text-2xl font-bold mb-4" style={{ color: t.text }}>
          Buscar tareas
        </Text>

        <View className="relative mb-2">
          <TextInput
            className="rounded-xl px-4 py-3 text-base pr-10 border"
            placeholder="Buscar por título o descripción..."
            placeholderTextColor={t.textMuted}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCorrect={false}
            style={{
              backgroundColor: t.card,
              borderColor: t.border,
              color: t.text,
            }}
          />
          {loading && (
            <View className="absolute right-3 top-2.5">
              <Spinner size="small" color={isDark ? DARK.accent : 'gray'} />
            </View>
          )}
        </View>

        {showMinHint && (
          <Text className="text-xs mb-3 ml-1" style={{ color: t.textMuted }}>
            Escribe al menos 2 caracteres...
          </Text>
        )}

        {!loading && results.length > 0 && (
          <Text className="text-xs mb-3 ml-1" style={{ color: t.textMuted }}>
            {results.length} resultado{results.length !== 1 ? 's' : ''} para "{q}"
          </Text>
        )}

        {showPrompt && (
          <Box className="flex-1 items-center justify-center">
            <Text className="text-center text-base" style={{ color: t.textMuted }}>
              Escribe para buscar entre tus tareas
            </Text>
          </Box>
        )}

        {showEmpty && (
          <Box className="flex-1 items-center justify-center">
            <Text className="font-semibold text-base" style={{ color: t.textMuted }}>
              Sin resultados
            </Text>
            <Text className="text-center text-sm mt-1" style={{ color: t.textMuted }}>
              No hay tareas que coincidan con "{q}"
            </Text>
          </Box>
        )}

        {!loading && results.length > 0 && (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TaskItem
                task={item}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            )}
            keyboardShouldPersistTaps="handled"
          />
        )}
      </Box>
    </SafeAreaView>
  );
}
