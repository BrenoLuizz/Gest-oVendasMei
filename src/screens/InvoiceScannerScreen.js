import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert
} from 'react-native';

import { CameraView, Camera } from 'expo-camera';

import AsyncStorage from '@react-native-async-storage/async-storage';

import api from '../services/api';

export default function InvoiceScannerScreen() {

  const [hasPermission, setHasPermission] =
    useState(null);

  const [scanned, setScanned] =
    useState(false);

  const [invoice, setInvoice] =
    useState(null);

  // ==========================================
  // PERMISSÃO CÂMERA
  // ==========================================

  useEffect(() => {

    (async () => {

      const { status } =
        await Camera.requestCameraPermissionsAsync();

      setHasPermission(status === 'granted');

    })();

  }, []);

  // ==========================================
  // QR CODE LIDO
  // ==========================================

  async function handleBarCodeScanned({
    data
  }) {

    try {

      setScanned(true);

      const token =
        await AsyncStorage.getItem('@token');

      const response =
        await api.post(

          '/invoice/import',

          {
            qr_code: data
          },

          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

      setInvoice(response.data.invoice);

      Alert.alert(
        'Sucesso',
        'Nota fiscal importada'
      );

    } catch (error) {

      console.log(error);

      Alert.alert(
        'Erro',
        'Erro ao importar nota'
      );

    }

  }

  // ==========================================
  // SEM PERMISSÃO
  // ==========================================

  if (hasPermission === null) {

    return (
      <View style={styles.center}>
        <Text>Solicitando câmera...</Text>
      </View>
    );

  }

  if (hasPermission === false) {

    return (
      <View style={styles.center}>
        <Text>Sem acesso à câmera</Text>
      </View>
    );

  }

  return (

    <View style={styles.container}>

      {/* CAMERA */}

      <CameraView

        onBarcodeScanned={
          scanned
            ? undefined
            : handleBarCodeScanned
        }

        barcodeScannerSettings={{
          barcodeTypes: ['qr']
        }}

        style={StyleSheet.absoluteFillObject}

      />

      {/* OVERLAY */}

      <View style={styles.overlay}>

        <View style={styles.scanArea} />

        <Text style={styles.scanText}>
          Escaneie o QR Code da NF-e
        </Text>

      </View>

      {/* DADOS NF */}

      {invoice && (

        <View style={styles.invoiceBox}>

          <Text style={styles.invoiceTitle}>
            Nota Fiscal Importada
          </Text>

          <Text>
            Número: {invoice.number}
          </Text>

          <Text>
            Cliente: {invoice.client}
          </Text>

          <Text>
            Empresa: {invoice.company}
          </Text>

          <Text>
            Total: R$ {invoice.total}
          </Text>

          <Text>
            Status: {invoice.status}
          </Text>

        </View>

      )}

      {/* NOVA LEITURA */}

      {scanned && (

        <TouchableOpacity
          style={styles.button}
          onPress={() => {

            setScanned(false);

            setInvoice(null);

          }}
        >

          <Text style={styles.buttonText}>
            Escanear Novamente
          </Text>

        </TouchableOpacity>

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor: '#000'

  },

  center: {

    flex: 1,

    justifyContent: 'center',

    alignItems: 'center'

  },

  overlay: {

    flex: 1,

    justifyContent: 'center',

    alignItems: 'center'

  },

  scanArea: {

    width: 260,

    height: 260,

    borderWidth: 4,

    borderColor: '#22c55e',

    backgroundColor: 'transparent',

    borderRadius: 20

  },

  scanText: {

    color: '#fff',

    marginTop: 20,

    fontSize: 18,

    fontWeight: 'bold'

  },

  invoiceBox: {

    position: 'absolute',

    bottom: 120,

    left: 20,

    right: 20,

    backgroundColor: '#fff',

    padding: 20,

    borderRadius: 20

  },

  invoiceTitle: {

    fontSize: 20,

    fontWeight: 'bold',

    marginBottom: 10

  },

  button: {

    position: 'absolute',

    bottom: 40,

    left: 20,

    right: 20,

    backgroundColor: '#2563eb',

    padding: 18,

    borderRadius: 15

  },

  buttonText: {

    color: '#fff',

    textAlign: 'center',

    fontWeight: 'bold',

    fontSize: 16

  }

});