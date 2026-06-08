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

export default function NewClientScreen({ navigation }) {

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  async function saveClient() {

    try {

      await api.post('/clients', {
        name,
        phone,
        email
      });

      Alert.alert('Sucesso', 'Cliente cadastrado');

      navigation.goBack();

    } catch (error) {

      Alert.alert('Erro', 'Erro ao cadastrar');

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
        placeholder='Telefone'
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
      />

      <TextInput
        placeholder='Email'
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={saveClient}
      >

        <Text style={styles.buttonText}>
          Salvar
        </Text>

      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20
  },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 15,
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
    fontWeight: 'bold'
  }
});