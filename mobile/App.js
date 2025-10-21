import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert, Platform, Animated } from 'react-native';
import RNBlueetoothClassic from 'react-native-bluetooth-classic';

export default function App() {
  const [status, setStatus] = useState("Desconhecido");
  const [isLoading, setIsLoading] = useState(false);
  const fadeAnim = new Animated.Value(1);

  const startLoadingAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.7,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const stopLoadingAnimation = () => {
    fadeAnim.stopAnimation();
    fadeAnim.setValue(1);
  };

  async function verificarBluetooth() {
    setIsLoading(true);
    startLoadingAnimation();
    
    let newStatus = 'Desconhecido';
    
    if (Platform.OS === 'web') {
      newStatus = 'Indisponível';
      setStatus(newStatus);
    } else {
      try {
        const enabled = await RNBlueetoothClassic.isBluetoothEnabled(); 
        newStatus = enabled ? 'Ativo' : 'Desativado';
        setStatus(newStatus);
      } catch (bluetoothError) {
        console.error('Erro ao verificar Bluetooth Nativo:', bluetoothError);
        newStatus = 'Erro';
        setStatus(newStatus);
      }
    }
    
    try {
      const serverAddress = 'http://localhost:3000/status';
      const response = await fetch(serverAddress, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bluetooth: newStatus,
        }),
      });

      const data = await response.json();
      Alert.alert('Sucesso', `Status enviado: ${data.recebido}`);

    } catch(connectionError){
      console.error('Erro de Conexão com o Servidor:', connectionError);
      Alert.alert('Erro', 'Não foi possível conectar ao servidor.');
    }
    
    setIsLoading(false);
    stopLoadingAnimation();
  }

  const getStatusColor = () => {
    switch(status) {
      case 'Ativo': return '#00C853';
      case 'Desativado': return '#FF3B30';
      case 'Erro': return '#FF9500';
      case 'Indisponível': return '#8E8E93';
      default: return '#007AFF';
    }
  };

  const getStatusIcon = () => {
    switch(status) {
      case 'Ativo': return '●';
      case 'Desativado': return '●';
      case 'Erro': return '⚠';
      case 'Indisponível': return '—';
      default: return '?';
    }
  };

  return(
    <View style={styles.container}>
      {/* Header Minimalista */}
      <View style={styles.header}>
        <Text style={styles.title}>Bluetooth Status</Text>
        <View style={styles.divider} />
      </View>

      {/* Status Card */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>STATUS ATUAL</Text>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
          <Text style={[styles.statusText, { color: getStatusColor() }]}>
            {status.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Botão Principal */}
      <Animated.View style={[styles.buttonWrapper, { opacity: fadeAnim }]}>
        <TouchableOpacity 
          style={[
            styles.button,
            isLoading && styles.buttonLoading
          ]}
          onPress={verificarBluetooth}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'VERIFICANDO...' : 'VERIFICAR STATUS'}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Aviso Web */}
      {Platform.OS === 'web' && (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Ambiente web - Bluetooth não disponível
          </Text>
        </View>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Sistema de Monitoramento</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 32,
    paddingTop: 80,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'flex-start',
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: '300',
    color: '#000000',
    letterSpacing: -0.5,
    marginBottom: 16,
  },
  divider: {
    width: 48,
    height: 2,
    backgroundColor: '#000000',
  },
  statusContainer: {
    marginBottom: 48,
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  statusText: {
    fontSize: 24,
    fontWeight: '400',
    letterSpacing: 0.5,
  },
  buttonWrapper: {
    marginBottom: 32,
  },
  button: {
    backgroundColor: '#000000',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#000000',
  },
  buttonLoading: {
    backgroundColor: '#666666',
    borderColor: '#666666',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  infoBox: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#8E8E93',
  },
  infoText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '400',
    lineHeight: 20,
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#C7C7CC',
    fontWeight: '400',
    letterSpacing: 0.5,
  },
});