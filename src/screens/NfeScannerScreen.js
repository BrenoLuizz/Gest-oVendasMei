import React, { useState } from 'react';

import {
  View,
  Text,
  Alert,
  StyleSheet
} from 'react-native';

import { CameraView, useCameraPermissions } from 'expo-camera';

import api from '../services/api';

export default function NfeScannerScreen() {

  const [permission, requestPermission] =
    useCameraPermissions();

  const [scanned, setScanned] =
    useState(false);

  if (!permission) {

    return <View />;

  }

  if (!permission.granted) {

    return (
      <View style={styles.center}>

        <Text>
          Permissão câmera necessária
        </Text>

        <Text onPress={requestPermission}>
          Permitir
        </Text>

      </View>
    );

  }

  async function handleBarCodeScanned({ data }) {

    if (scanned) return;

    setScanned(true);

    try {

      const token = 'SEU_TOKEN';

      const response =
        await api.post(
          '/scan/nfe',
          {
            qrCodeUrl: data
          },
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      Alert.alert(
        'NF-e importada',
        `Empresa: ${response.data.invoice.company}`
      );

    } catch {

      Alert.alert(
        'Erro',
        'Não foi possível importar NF-e'
      );

    }

    setTimeout(() => {

      setScanned(false);

    }, 3000);

  }

  return (

    <View style={{ flex: 1 }}>

      <CameraView
        style={{ flex: 1 }}
        barcodeScannerSettings={{
          barcodeTypes: ['qr']
        }}
        onBarcodeScanned={handleBarCodeScanned}
      />

    </View>

  );

}

const styles = StyleSheet.create({

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  }

});