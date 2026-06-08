import React, { useState } from 'react';

import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert
} from 'react-native';

import api from '../services/api';

export default function NewUserScreen({ navigation }) {

  const [name, setName] = useState('');

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  async function register() {

    try {

      await api.post('/register', {

        name,
        email,
        password

      });

      Alert.alert(
        'Sucesso',
        'Usuário cadastrado'
      );

      navigation.goBack();

    } catch (error) {

      Alert.alert(
        'Erro',
        'Erro ao cadastrar usuário'
      );
    }
  }

  return (

    <View style={styles.container}>

      <TextInput
        placeholder='Nome'
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

      <TextInput
        placeholder='Email'
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        placeholder='Senha'
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={register}
      >

        <Text style={styles.buttonText}>
          Cadastrar
        </Text>

      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#f5f5f5'
  },

  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15
  },

  button: {
    backgroundColor: '#16a34a',
    padding: 15,
    borderRadius: 10
  },

  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16
  }
});