import { registerRootComponent } from 'expo';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabs from './src/navigation/BottomTabs';
import LoginScreen from './src/screens/LoginScreen';
import NewClientScreen from './src/screens/NewClientScreen';
import NewProductScreen from './src/screens/NewProductScreen';
import NewUserScreen from './src/screens/NewUserScreen';
import NewSaleScreen from './src/screens/NewSaleScreen';
import MeiControlScreen from './src/screens/MeiControlScreen';
import InvoiceScannerScreen from './src/screens/InvoiceScannerScreen';

const Stack = createNativeStackNavigator();

function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={BottomTabs} options={{ headerShown: false }} />
        <Stack.Screen name="NewClient" component={NewClientScreen} />
        <Stack.Screen name="NewProduct" component={NewProductScreen} />
        <Stack.Screen name="NewUser" component={NewUserScreen} />
        <Stack.Screen name="NewSale" component={NewSaleScreen} />
        <Stack.Screen name="MeiControl" component={MeiControlScreen} />
        <Stack.Screen name="Scanner" component={InvoiceScannerScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

registerRootComponent(App);
