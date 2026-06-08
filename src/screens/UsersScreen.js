import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert
} from 'react-native';

import api from '../services/api';

export default function UsersScreen({ navigation }) {

  const [users, setUsers] = useState([]);

  async function loadUsers() {

    try {

      const response = await api.get('/users');

      setUsers(response.data);

    } catch (error) {

      Alert.alert(
        'Erro',
        'Erro ao carregar usuários'
      );
    }
  }

  async function deleteUser(id) {

    try {

      await api.delete(`/users/${id}`);

      loadUsers();

    } catch (error) {

      Alert.alert(
        'Erro',
        'Erro ao excluir usuário'
      );
    }
  }

  function confirmDelete(id) {

    Alert.alert(
      'Excluir Usuário',
      'Deseja excluir este usuário?',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Excluir',
          onPress: () => deleteUser(id)
        }
      ]
    );
  }

  useEffect(() => {

    const unsubscribe = navigation.addListener('focus', () => {

      loadUsers();

    });

    return unsubscribe;

  }, [navigation]);

  return (

    <View style={styles.container}>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('NewUser')}
      >

        <Text style={styles.buttonText}>
          Novo Usuário
        </Text>

      </TouchableOpacity>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (

          <View style={styles.card}>

            <Text style={styles.name}>
              {item.name}
            </Text>

            <Text>
              {item.email}
            </Text>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => confirmDelete(item.id)}
            >

              <Text style={styles.deleteText}>
                Excluir
              </Text>

            </TouchableOpacity>

          </View>
        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5'
  },

  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20
  },

  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  },

  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10
  },

  name: {
    fontSize: 20,
    fontWeight: 'bold'
  },

  deleteButton: {
    backgroundColor: '#dc2626',
    padding: 10,
    borderRadius: 10,
    marginTop: 15
  },

  deleteText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  }
});