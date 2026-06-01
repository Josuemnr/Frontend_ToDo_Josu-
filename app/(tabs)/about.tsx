import { useEffect, useState } from 'react';
import { Alert, Pressable, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Box } from '@/components/ui/box';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { logout } from '@/services/auth/authService';
import { getProfile } from '@/services/users/userService';
import { UserProfile } from '@/types/User';
import { useAppTheme, DARK, LIGHT } from '@/contexts/AppThemeContext';

const PHOTO_KEY = '@profile_photo';

export default function ProfileScreen() {
  const { isDark } = useAppTheme();
  const t = isDark ? DARK : LIGHT;

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch(() => Alert.alert('Error', 'No se pudo cargar el perfil'))
      .finally(() => setLoading(false));

    AsyncStorage.getItem(PHOTO_KEY).then((uri) => {
      if (uri) setPhotoUri(uri);
    });
  }, []);

  const handlePickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Se necesita acceso a la galería para cambiar la foto.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setPhotoUri(uri);
      await AsyncStorage.setItem(PHOTO_KEY, uri);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      router.replace('/login');
    } catch (e) {
      Alert.alert('Error', 'No se pudo cerrar la sesión');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: t.bg }}>
      <Box className="flex-1 p-4">
        <Text className="text-2xl font-bold mb-6" style={{ color: t.text }}>
          Mi perfil
        </Text>

        {loading && (
          <Box className="mt-10 items-center">
            <Spinner size="large" color={isDark ? DARK.accent : 'grey'} />
          </Box>
        )}

        {!loading && profile && (
          <>
            <Box className="items-center mb-6">
              <Pressable onPress={handlePickPhoto} style={{ marginBottom: 12 }}>
                <View
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: 48,
                    overflow: 'hidden',
                    backgroundColor: isDark ? DARK.accentDim : '#2563EB',
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: isDark ? DARK.accent : 'transparent',
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: isDark ? 0.6 : 0,
                    shadowRadius: 16,
                    elevation: isDark ? 8 : 0,
                  }}
                >
                  {photoUri ? (
                    <Image
                      source={{ uri: photoUri }}
                      style={{ width: 96, height: 96 }}
                      contentFit="cover"
                    />
                  ) : (
                    <Text className="text-white text-4xl font-bold">
                      {profile.fullName.charAt(0).toUpperCase()}
                    </Text>
                  )}
                </View>

                <View
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: isDark ? DARK.accent : '#2563EB',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 2,
                    borderColor: t.bg,
                  }}
                >
                  <Ionicons name="camera" size={14} color="#fff" />
                </View>
              </Pressable>

              <Text className="text-xl font-bold" style={{ color: t.text }}>
                {profile.fullName}
              </Text>
              <Text className="text-sm" style={{ color: t.textMuted }}>
                {profile.role}
              </Text>
            </Box>

            <Box
              className="rounded-2xl overflow-hidden mb-6 border"
              style={{ backgroundColor: t.card, borderColor: t.border }}
            >
              <ProfileRow label="Correo" value={profile.email} isDark={isDark} />
              <Box className="h-px" style={{ backgroundColor: t.separator }} />
              <ProfileRow label="Nombre" value={profile.fullName} isDark={isDark} />
              <Box className="h-px" style={{ backgroundColor: t.separator }} />
              <ProfileRow label="Rol" value={profile.role} isDark={isDark} />
              <Box className="h-px" style={{ backgroundColor: t.separator }} />
              <ProfileRow label="Estado" value={profile.active ? 'Activo' : 'Inactivo'} isDark={isDark} />
            </Box>

            <TouchableOpacity
              onPress={handleLogout}
              disabled={loggingOut}
              className="rounded-2xl py-4 items-center border"
              style={{
                backgroundColor: isDark ? 'transparent' : '#FEF2F2',
                borderColor: isDark ? '#7F1D1D' : '#FECACA',
              }}
            >
              {loggingOut ? (
                <Spinner size="small" color="red" />
              ) : (
                <Text className="font-semibold text-base" style={{ color: isDark ? '#FCA5A5' : '#DC2626' }}>
                  Cerrar sesión
                </Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </Box>
    </SafeAreaView>
  );
}

function ProfileRow({ label, value, isDark }: { label: string; value: string; isDark: boolean }) {
  const t = isDark ? DARK : LIGHT;
  return (
    <Box className="flex-row justify-between items-center px-4 py-3">
      <Text className="text-sm" style={{ color: t.textMuted }}>{label}</Text>
      <Text className="font-medium text-sm" style={{ color: t.text }}>{value}</Text>
    </Box>
  );
}
