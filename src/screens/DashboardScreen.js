import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart, BarChart } from 'react-native-chart-kit';
import api from '../services/api';

const W = Dimensions.get('window').width;

export default function DashboardScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState({ totalSales: 0, totalOrders: 0, totalClients: 0, totalProducts: 0, percentage: 0, alert: '', meiLimit: 81000 });

  async function loadDashboard() {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('@token');
      const response = await api.get('/dashboard', { headers: { Authorization: `Bearer ${token}` } });
      setDashboard(response.data);
    } catch (error) {
      Alert.alert('Erro', 'Erro ao carregar dashboard');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDashboard(); }, []);

  if (loading) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#2563eb" /></View>;

  const ticketMedio = dashboard.totalOrders > 0 ? (dashboard.totalSales / dashboard.totalOrders).toFixed(2) : '0.00';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Gestão MEI</Text>
          <Text style={styles.headerSub}>Sistema de Vendas</Text>
        </View>
        <Text style={styles.menuIcon}>☰</Text>
      </View>

      <Text style={styles.sectionTitle}>Dashboard Executivo</Text>
      <Text style={styles.sectionSub}>Acompanhe suas vendas e performance</Text>

      <View style={styles.row}>
        <View style={[styles.metricCard, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.metricLabel}>Vendas do Mês</Text>
          <Text style={styles.metricValue}>R$ {Number(dashboard.totalSales).toFixed(2)}</Text>
          <Text style={styles.metricSub}>Nenhuma venda realizada</Text>
        </View>
        <View style={[styles.metricCard, { flex: 1 }]}>
          <Text style={styles.metricLabel}>Ticket Médio</Text>
          <Text style={styles.metricValue}>R$ {ticketMedio}</Text>
          <Text style={styles.metricSub}>Valor médio por venda</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Faturamento dos Últimos 6 Meses</Text>
        <LineChart
          data={{ labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'], datasets: [{ data: [0, 0, 0, 0, 0, dashboard.totalSales || 0] }] }}
          width={W - 64}
          height={160}
          chartConfig={{ backgroundColor: '#fff', backgroundGradientFrom: '#fff', backgroundGradientTo: '#fff', decimalPlaces: 0, color: (o = 1) => `rgba(37,99,235,${o})`, labelColor: (o = 1) => `rgba(107,114,128,${o})` }}
          bezier
          style={{ borderRadius: 8 }}
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.card, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.cardTitle}>Produtos Mais Vendidos</Text>
          <View style={styles.emptyState}><Text style={styles.emptyIcon}>📦</Text><Text style={styles.emptyText}>Nenhuma venda até o momento</Text></View>
        </View>
        <View style={[styles.card, { flex: 1 }]}>
          <Text style={styles.cardTitle}>Vendas por Categoria</Text>
          <View style={styles.emptyState}><Text style={styles.emptyIcon}>📊</Text><Text style={styles.emptyText}>Nenhuma venda até o momento</Text></View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Vendas por Dia (Últimos 7 Dias)</Text>
        <View style={styles.emptyState}><Text style={styles.emptyIcon}>📅</Text><Text style={styles.emptyText}>Nenhuma venda até o momento</Text></View>
      </View>

      <TouchableOpacity style={styles.registerBtn} onPress={() => navigation.navigate('NewSale')}>
        <Text style={styles.registerBtnText}>+  Registrar Venda</Text>
      </TouchableOpacity>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 16, paddingTop: 20 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  headerSub: { fontSize: 12, color: '#6b7280' },
  menuIcon: { fontSize: 22, color: '#374151' },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', color: '#111827', marginTop: 20, marginHorizontal: 16 },
  sectionSub: { fontSize: 13, color: '#6b7280', marginHorizontal: 16, marginBottom: 16 },
  row: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 12 },
  metricCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, elevation: 2 },
  metricLabel: { fontSize: 13, color: '#6b7280', marginBottom: 4 },
  metricValue: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  metricSub: { fontSize: 11, color: '#9ca3af', marginTop: 4 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginHorizontal: 16, marginBottom: 12, elevation: 2 },
  cardTitle: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 12 },
  emptyState: { alignItems: 'center', paddingVertical: 20 },
  emptyIcon: { fontSize: 32, marginBottom: 8 },
  emptyText: { fontSize: 12, color: '#9ca3af', textAlign: 'center' },
  registerBtn: { backgroundColor: '#2563eb', marginHorizontal: 16, padding: 16, borderRadius: 12, alignItems: 'center' },
  registerBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
