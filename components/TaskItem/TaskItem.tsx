import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { Pressable } from "react-native";
import { useAppTheme, DARK, LIGHT } from "@/contexts/AppThemeContext";

type Task = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
};

type Props = {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (task: Task) => void;
};

export function TaskItem({ task, onToggle, onDelete, onEdit }: Props) {
  const { isDark } = useAppTheme();
  const t = isDark ? DARK : LIGHT;

  return (
    <Box
      className="flex-row items-center justify-between p-4 rounded-xl mb-3"
      style={{
        backgroundColor: task.completed
          ? isDark ? '#0A1A28' : '#F3F4F6'
          : t.card,
        borderWidth: task.completed ? 0 : 1,
        borderColor: t.border,
        shadowColor: isDark ? DARK.accent : 'transparent',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: isDark ? 0.08 : 0,
        shadowRadius: 6,
      }}
    >
      {/* LEFT SIDE */}
      <Box className="flex-row items-center flex-1 gap-3">
        {/* Checkbox */}
        <Pressable
          onPress={() => onToggle(task.id)}
          className="w-6 h-6 rounded-md items-center justify-center"
          style={{
            backgroundColor: task.completed ? '#16A34A' : 'transparent',
            borderWidth: task.completed ? 0 : 1.5,
            borderColor: task.completed ? '#16A34A' : t.border,
          }}
        >
          {task.completed && (
            <Text className="text-white text-xs">✓</Text>
          )}
        </Pressable>

        {/* Text */}
        <Box className="flex-1">
          <Text
            className="font-semibold"
            style={{
              color: task.completed ? t.textMuted : t.text,
              textDecorationLine: task.completed ? 'line-through' : 'none',
            }}
          >
            {task.title}
          </Text>
          {!!task.description && (
            <Text className="text-sm" style={{ color: t.textMuted }}>
              {task.description}
            </Text>
          )}
        </Box>
      </Box>

      {/* ACTION BUTTONS */}
      <Box className="flex-row items-center gap-1">
        {onEdit && (
          <Pressable onPress={() => onEdit(task)} className="px-2 py-1">
            <Text className="text-lg" style={{ color: isDark ? DARK.accent : '#60A5FA' }}>✎</Text>
          </Pressable>
        )}
        <Pressable onPress={() => onDelete(task.id)} className="px-2 py-1">
          <Text className="text-lg font-bold" style={{ color: isDark ? DARK.error : '#F87171' }}>✕</Text>
        </Pressable>
      </Box>
    </Box>
  );
}
