import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, Modal, ScrollView } from 'react-native';
import api from '../services/api';

export default function SalesScreen({ navigation }) {
  const [sales, setSales] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  async function loadSales() {
    try {
      const response = await api.get('/sales');
      setSales(response.data);
    } catch (error) {
      Alert.alert('Erro', 'Erro ao carregar vendas');
    }
  }

  async function deleteSale(id) {
    try {
      await api.delete(`/sales/${id}`);
      loadSales();
    } catch (error) {
      Alert.alert('Erro', 'Erro ao excluir venda');
    }
  }

  function confirmDelete(id) {
    Alert.alert('Excluir Venda', 'Deseja excluir esta venda?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => deleteSale(id) }
    ]);
  }

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadSales);
    return unsubscribe;
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Vendas</Text>
          <Text style={styles.subtitle}>Gerencie suas vendas</Text>
        </View>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(true)}>
          <Text style={styles.filterIcon}>⚙</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={sales}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🛒</Text>
            <Text style={styles.emptyTitle}>Nenhuma venda registrada</Text>
            <Text style={styles.emptyText}>Registre sua primeira venda.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.client}>{item.client}</Text>
                <Text style={styles.product}>Produto: {item.product}</Text>
                <Text style={styles.date}>{item.date}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.value}>R$ {Number(item.total).toFixed(2)}</Text>
                <TouchableOpacity onPress={() => confirmDelete(item.id)} style={styles.deleteBtn}>
                  <Text style={styles.deleteText}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('NewSale')}>
        <Text style={styles.fabText}>+  Nova Venda</Text>
      </TouchableOpacity>

      <Modal visible={showFilters} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filtros</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Text style={styles.clearText}>Limpar</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.filterLabel}>Filtros Avançados</Text>
            <Text style={styles.filterSub}>Refine sua busca de vendas</Text>
            <Text style={styles.fieldLabel}>Data inicial</Text>
            <View style={styles.fieldBox}><Text style={styles.fieldPlaceholder}>Selecione a data inicial</Text><Text>📅</Text></View>
            <Text style={styles.fieldLabel}>Data final</Text>
            <View style={styles.fieldBox}><Text style={styles.fieldPlaceholder}>Selecione a data final</Text><Text>📅</Text></View>
            <Text style={styles.fieldLabel}>Categoria</Text>
            <View style={styles.fieldBox}><Text style={styles.fieldPlaceholder}>Selecione uma categoria</Text><Text>▾</Text></View>
            <Text style={styles.fieldLabel}>Status</Text>
            <View style={styles.fieldBox}><Text style={styles.fieldPlaceholder}>Selecione o status</Text><Text>▾</Text></View>
            <TouchableOpacity style={styles.filterApplyBtn} onPress={() => setShowFilters(false)}>
              <Text style={styles.filterApplyText}>⚙  Filtrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 16, paddingTop: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6b7280' },
  filterBtn: { padding: 8 },
  filterIcon: { fontSize: 20 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 10, elevation: 2 },
  cardRow: { flexDirection: 'row' },
  client: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 4 },
  product: { fontSize: 13, color: '#6b7280' },
  date: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
  value: { fontSize: 18, fontWeight: 'bold', color: '#2563eb', marginBottom: 8 },
  deleteBtn: { backgroundColor: '#fee2e2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  deleteText: { color: '#dc2626', fontWeight: '600', fontSize: 13 },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#374151', marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#6b7280', textAlign: 'center' },
  fab: { backgroundColor: '#2563eb', margin: 16, padding: 16, borderRadius: 12, alignItems: 'center' },
  fabText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  clearText: { color: '#2563eb', fontWeight: '600' },
  filterLabel: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 4 },
  filterSub: { fontSize: 13, color: '#6b7280', marginBottom: 16 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  fieldBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, padding: 14, marginBottom: 12 },
  fieldPlaceholder: { color: '#9ca3af', fontSize: 14 },
  filterApplyBtn: { backgroundColor: '#2563eb', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  filterApplyText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
