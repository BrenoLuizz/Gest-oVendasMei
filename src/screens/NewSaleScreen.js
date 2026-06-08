import React, { useState } from 'react';

import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
 StyleSheet
} from 'react-native';

export default function NewSaleScreen() {

  const [client, setClient] = useState('');
  const [product, setProduct] = useState('');
  const [total, setTotal] = useState('');

  return (

    <View style={styles.container}>

      <TextInput
        placeholder='Cliente'
        style={styles.input}
        value={client}
        onChangeText={setClient}
      />

      <TextInput
        placeholder='Produto'
        style={styles.input}
        value={product}
        onChangeText={setProduct}
      />

      <TextInput
        placeholder='Valor'
        style={styles.input}
        value={total}
        onChangeText={setTotal}
      />

      <TouchableOpacity style={styles.button}>

        <Text style={styles.buttonText}>
          Salvar Venda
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