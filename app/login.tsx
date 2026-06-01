import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { login } from '@/services/auth/authService';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (errorMsg) setErrorMsg('');
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    if (errorMsg) setErrorMsg('');
  };

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Ingresa tu correo y contraseña');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      await login(email.trim(), password);
      router.replace('/(tabs)');
    } catch (error: any) {
      if (error.code === 'auth/invalid-credential') {
        setErrorMsg('Correo o contraseña incorrectos');
      } else if (error.code === 'sync/failed') {
        Alert.alert('Error de conexión', error.message);
      } else {
        setErrorMsg(error.message ?? 'Error al iniciar sesión');
      }
    } finally {
      setLoading(false);
    }
  }

  const hasError = errorMsg.length > 0;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#090F1A" />

      <View style={styles.header}>
        <View style={styles.iconWrapper}>
          <Text style={styles.iconCheck}>✓</Text>
        </View>
        <Text style={styles.title}>ToDo App</Text>
        <Text style={styles.subtitle}>INICIA SESIÓN PARA CONTINUAR</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={[styles.input, hasError && styles.inputError]}
          placeholder="Correo electrónico"
          placeholderTextColor="#3D6080"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={handleEmailChange}
        />

        <TextInput
          style={[styles.input, hasError && styles.inputError]}
          placeholder="Contraseña"
          placeholderTextColor="#3D6080"
          secureTextEntry
          value={password}
          onChangeText={handlePasswordChange}
        />

        <View style={styles.errorContainer}>
          {hasError && (
            <Text style={styles.errorText}>{errorMsg}</Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.buttonWrapper, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          <View style={styles.buttonLayerCyan} />
          <View style={styles.buttonContent}>
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>ENTRAR</Text>
            )}
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.authorLabel}>AUTOR</Text>
        <Text style={styles.authorName}>Josué Monroy</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const CYAN = '#00D4FF';
const DARK = '#090F1A';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 44,
  },
  iconWrapper: {
    width: 82,
    height: 82,
    borderRadius: 22,
    backgroundColor: '#0AAFCC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: CYAN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 22,
    elevation: 14,
  },
  iconCheck: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: 'bold',
    lineHeight: 44,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 6,
  },
  subtitle: {
    color: '#00C4E8',
    fontSize: 11,
    letterSpacing: 4,
  },
  form: {
    marginBottom: 28,
  },
  input: {
    backgroundColor: '#0F1E2F',
    borderWidth: 1.5,
    borderColor: '#1B3550',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 17,
    marginBottom: 14,
    fontSize: 15,
    color: '#FFFFFF',
    shadowColor: CYAN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  inputError: {
    borderColor: '#FF4D6D',
    shadowColor: '#FF4D6D',
    shadowOpacity: 0.4,
  },
  errorContainer: {
    height: 26,
    justifyContent: 'center',
    marginBottom: 10,
  },
  errorText: {
    color: '#FF4D6D',
    fontSize: 13,
  },
  buttonWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    height: 56,
    shadowColor: CYAN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.55,
    shadowRadius: 18,
    elevation: 12,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonLayerCyan: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#00B4D8',
    borderRadius: 14,
  },
  buttonContent: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 3,
  },
  footer: {
    alignItems: 'center',
  },
  authorLabel: {
    color: '#2A4A6A',
    fontSize: 10,
    letterSpacing: 3,
    marginBottom: 3,
  },
  authorName: {
    color: '#5A9CC5',
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 1,
  },
});
