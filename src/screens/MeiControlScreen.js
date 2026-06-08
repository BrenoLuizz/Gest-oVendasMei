import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export default function MeiControlScreen() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ totalSales: 0, meiLimit: 81000, percentage: 0 });

  async function loadData() {
    try {
      const token = await AsyncStorage.getItem('@token');
      const response = await api.get('/dashboard', { headers: { Authorization: `Bearer ${token}` } });
      setData(response.data);
    } catch (error) {
      Alert.alert('Erro', 'Erro ao carregar dados MEI');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  if (loading) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#2563eb" /></View>;

  const percent = data.percentage || 0;
  const barColor = percent >= 80 ? '#dc2626' : percent >= 50 ? '#f59e0b' : '#16a34a';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Controle MEI</Text>
        <Text style={styles.subtitle}>Controle de Faturamento MEI</Text>
        <Text style={styles.desc}>Acompanhe seu limite anual de faturamento</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.limitRow}>
          <Text style={styles.limitValue}>R$ {Number(data.totalSales).toFixed(2)}</Text>
          <Text style={styles.limitMax}> / R$ 81.000,00</Text>
        </View>
        <Text style={styles.percentText}>{percent.toFixed(0)}%</Text>

        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: `${Math.min(percent, 100)}%`, backgroundColor: barColor }]} />
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>ℹ</Text>
          <Text style={styles.infoText}>Sobre o limite do MEI</Text>
        </View>
        <Text style={styles.infoDesc}>
          O limite anual de faturamento do MEI é de R$ 81.000,00. Ao atingir 80% do limite, fique atento para não ultrapassar o valor permitido na sua categoria.
        </Text>

        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>💰</Text>
          <Text style={styles.emptyText}>Nenhum faturamento registrado</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: '#fff', padding: 20 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#111827' },
  subtitle: { fontSize: 18, fontWeight: '600', color: '#374151', marginTop: 4 },
  desc: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  card: { backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 20, elevation: 2 },
  limitRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 4 },
  limitValue: { fontSize: 28, fontWeight: 'bold', color: '#111827' },
  limitMax: { fontSize: 16, color: '#6b7280' },
  percentText: { fontSize: 16, color: '#6b7280', marginBottom: 12 },
  barBg: { height: 10, backgroundColor: '#e5e7eb', borderRadius: 5, marginBottom: 16 },
  barFill: { height: 10, borderRadius: 5 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  infoIcon: { fontSize: 16, marginRight: 6, color: '#6b7280' },
  infoText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  infoDesc: { fontSize: 13, color: '#6b7280', lineHeight: 20, marginBottom: 20 },
  emptyState: { alignItems: 'center', paddingVertical: 20 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#9ca3af' },
});
