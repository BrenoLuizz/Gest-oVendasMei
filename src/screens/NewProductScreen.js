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

export default function NewProductScreen({ navigation }) {

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');

  async function saveProduct() {

    try {

      await api.post('/products', {
        name,
        price,
        category
      });

      Alert.alert('Sucesso', 'Produto cadastrado');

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
        placeholder='Preço'
        style={styles.input}
        value={price}
        onChangeText={setPrice}
      />

      <TextInput
        placeholder='Categoria'
        style={styles.input}
        value={category}
        onChangeText={setCategory}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={saveProduct}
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