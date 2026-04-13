import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Vibration,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';

const App = () => {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');

  const [isLoading, setIsLoading] = useState(true);
  const [scanned, setScanned] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  // DELAY TO LET CAMERA INITIALIZE
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: (codes) => {
      if (scanned || codes.length === 0) return;

      const value = codes[0]?.value;
      if (!value) return;

      setScanned(true);
      setResult(value);

      // VIBRATE ON QR FOUND
      Vibration.vibrate(200);

      Alert.alert('QR Code Scanned!', value, [
        {
          text: 'Scan Again',
          onPress: () => {
            setScanned(false);
            setResult(null);
          },
        },
        { text: 'OK' },
      ]);
    },
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00ff00" />
        <Text style={styles.text}>Initializing Camera...</Text>
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Camera permission is required to scan QR codes</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Camera Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>No back camera found on this device</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={!scanned}
        codeScanner={codeScanner}
      />

      {/* Scanning Overlay */}
      <View style={styles.overlay}>
        <View style={styles.scanFrame}>
          <Text style={styles.scanText}>Align QR Code Here</Text>
        </View>
      </View>

      {/* Result */}
      {result && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultLabel}>Scanned QR Code:</Text>
          <Text style={styles.resultText} selectable>
            {result}
          </Text>
        </View>
      )}
    </View>
  );
};

//STYLING

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 280,
    height: 280,
    borderWidth: 4,
    borderColor: '#00ff00',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanText: {
    color: '#00ff00',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 320,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  text: { 
    color: '#fff', 
    fontSize: 18, 
    marginBottom: 20, 
    textAlign: 'center' 
  },
  button: {
    backgroundColor: '#00ff00',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  buttonText: { 
    color: '#000', 
    fontWeight: 'bold', 
    fontSize: 18 
  },
  resultContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.85)',
    padding: 20,
    borderRadius: 15,
  },
  resultLabel: { color: '#0f0', fontSize: 16, marginBottom: 8 },
  resultText: { color: '#fff', fontSize: 18 },
});

export default App;