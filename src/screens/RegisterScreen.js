import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import api from '../services/api';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function register() {
    if (password !== confirm) { Alert.alert('Erro', 'As senhas não coincidem'); return; }
    if (password.length < 6) { Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres'); return; }
    try {
      await api.post('/users', { name, email, password });
      Alert.alert('Sucesso', 'Conta criada com sucesso!', [{ text: 'OK', onPress: () => navigation.navigate('Login') }]);
    } catch (error) {
      Alert.alert('Erro', 'Erro ao criar conta');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>👤</Text>
      </View>
      <Text style={styles.title}>Criar Conta</Text>
      <Text style={styles.subtitle}>Preencha os dados para criar sua conta</Text>

      <Text style={styles.label}>Nome Completo</Text>
      <TextInput placeholder="Seu nome completo" style={styles.input} value={name} onChangeText={setName} />

      <Text style={styles.label}>Email</Text>
      <TextInput placeholder="seu@email.com" style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

      <Text style={styles.label}>Senha</Text>
      <View style={styles.inputRow}>
        <TextInput placeholder="Mínimo 6 caracteres" style={[styles.input, { flex: 1, marginBottom: 0 }]} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
        <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
          <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁'}</Text>
        </TouchableOpacity>
      </View>
      <View style={{ marginBottom: 16 }} />

      <Text style={styles.label}>Confirmar Senha</Text>
      <View style={styles.inputRow}>
        <TextInput placeholder="Confirme sua senha" style={[styles.input, { flex: 1, marginBottom: 0 }]} value={confirm} onChangeText={setConfirm} secureTextEntry={!showConfirm} />
        <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowConfirm(!showConfirm)}>
          <Text style={styles.eyeText}>{showConfirm ? '🙈' : '👁'}</Text>
        </TouchableOpacity>
      </View>
      <View style={{ marginBottom: 16 }} />

      <TouchableOpacity style={styles.button} onPress={register}>
        <Text style={styles.buttonText}>👤  Criar Conta</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.loginText}>Já tem uma conta? <Text style={styles.loginLink}>Faça login aqui</Text></Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  iconContainer: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginBottom: 16 },
  icon: { fontSize: 28 },
  title: { fontSize: 26, fontWeight: 'bold', textAlign: 'center', color: '#111827', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginBottom: 28 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, padding: 14, marginBottom: 16, fontSize: 15 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  eyeBtn: { padding: 14, position: 'absolute', right: 0 },
  eyeText: { fontSize: 18 },
  button: { backgroundColor: '#2563eb', padding: 16, borderRadius: 10, marginTop: 8, marginBottom: 20 },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: 'bold', fontSize: 16 },
  loginText: { textAlign: 'center', color: '#6b7280', fontSize: 14 },
  loginLink: { color: '#2563eb', fontWeight: '600' },
});
