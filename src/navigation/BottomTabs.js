import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import DashboardScreen from '../screens/DashboardScreen';
import ProductsScreen from '../screens/ProductsScreen';
import ClientsScreen from '../screens/ClientsScreen';
import SalesScreen from '../screens/SalesScreen';
import MeiControlScreen from '../screens/MeiControlScreen';

const Tab = createBottomTabNavigator();

function TabIcon({ name }) {
  const icons = { Dashboard: '🏠', Produtos: '📦', 'Limite MEI': '💰', Clientes: '👥', Vendas: '🛒' };
  return <Text style={{ fontSize: 20 }}>{icons[name] || '📋'}</Text>;
}

export default function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: () => <TabIcon name={route.name} />,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: '#e5e7eb', height: 60, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Produtos" component={ProductsScreen} />
      <Tab.Screen name="Limite MEI" component={MeiControlScreen} />
      <Tab.Screen name="Clientes" component={ClientsScreen} />
      <Tab.Screen name="Vendas" component={SalesScreen} />
    </Tab.Navigator>
  );
}
