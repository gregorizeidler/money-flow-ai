import { StatusBar } from "expo-status-bar";
import { AppState, AppStateStatus, Linking, StyleSheet, View, ActivityIndicator, TouchableOpacity, Text, Platform } from "react-native";
import { WebView } from "react-native-webview";
import Constants from "expo-constants";
import { useEffect, useRef, useState } from "react";
import { Audio } from 'expo-av';
import { Mic, MicOff, Sparkles } from 'lucide-react-native';

export default function App() {
  // Pega o IP do seu computador automaticamente para o celular conseguir conectar
  const debuggerHost = Constants.expoConfig?.hostUri?.split(':')[0];
  const devUrl = debuggerHost ? `http://${debuggerHost}:3000` : "http://localhost:3000";

  const baseUrl = __DEV__
    ? devUrl
    : "https://moneyflow.app";
    
  // Abrir direto no Chat para testar a IA e funcionalidades
  const initialUrl = `${baseUrl}/chat`;

  const webViewRef = useRef<any>(null);
  const appStateRef = useRef(AppState.currentState);
  const lastBackgroundTime = useRef<number>(0);
  const [isReloading, setIsReloading] = useState(false);
  
  // Voice Chat State
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (appStateRef.current === "active" && nextAppState.match(/inactive|background/)) {
        lastBackgroundTime.current = Date.now();
      }

      if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        const timeInBackground = Date.now() - lastBackgroundTime.current;
        if (timeInBackground > 60000) {
          setIsReloading(true);
          setTimeout(() => {
            webViewRef.current?.reload?.();
            setIsReloading(false);
          }, 200);
        }
      }

      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => subscription.remove();
  }, []);

  const handleMessage = async (event: any) => {
    try {
      const data = Platform.OS === 'web' 
        ? event.data 
        : JSON.parse(event.nativeEvent.data);

      if (data.type === "OPEN_EXTERNAL_LINK" && data.url) {
        if (Platform.OS === 'web') {
          window.open(data.url, '_blank');
        } else {
          const canOpen = await Linking.canOpenURL(data.url);
          if (canOpen) {
            await Linking.openURL(data.url);
          }
        }
      }
    } catch (error) {
      console.error("Erro ao processar mensagem:", error);
    }
  };

  useEffect(() => {
    if (Platform.OS === 'web') {
      window.addEventListener('message', handleMessage);
      return () => window.removeEventListener('message', handleMessage);
    }
  }, []);

  // Voice Chat Logic
  async function startRecording() {
    try {
      console.log('Requesting permissions..');
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') return;

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      console.log('Starting recording..');
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
      console.log('Recording started');
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  }

  async function stopRecording() {
    console.log('Stopping recording..');
    setRecording(null);
    setIsRecording(false);
    
    if (recording) {
      await recording.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
      });
      const uri = recording.getURI();
      console.log('Recording stopped and stored at', uri);
      
      const message = JSON.stringify({
        type: 'VOICE_RECORDING',
        uri: uri
      });

      if (Platform.OS === 'web') {
        webViewRef.current?.contentWindow?.postMessage(message, '*');
      } else {
        webViewRef.current?.postMessage(message);
      }
    }
  }

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' ? (
        <iframe
          ref={(ref) => (webViewRef.current = ref)}
          src={initialUrl}
          style={{ flex: 1, border: 'none', backgroundColor: '#000' }}
          title="MoneyFlow WebView"
        />
      ) : (
        <WebView
          ref={webViewRef}
          source={{
            uri: initialUrl,
            headers: {
              "User-Agent": "MoneyFlowMobile/1.0",
            },
          }}
          style={styles.webview}
          userAgent="MoneyFlowMobile/1.0"
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          allowsBackForwardNavigationGestures
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState
          scalesPageToFit
          showsVerticalScrollIndicator={false}
          onMessage={handleMessage}
          renderLoading={() => (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#3b82f6" />
            </View>
          )}
          androidLayerType="hardware"
        />
      )}

      {/* Real-time Voice Button (ChatGPT Style) */}
      <View style={styles.voiceContainer}>
        <TouchableOpacity 
          style={[styles.voiceButton, isRecording && styles.voiceButtonActive]}
          onPress={isRecording ? stopRecording : startRecording}
        >
          {isRecording ? (
            <MicOff color="#fff" size={24} />
          ) : (
            <Mic color="#fff" size={24} />
          )}
        </TouchableOpacity>
        {isRecording && (
          <View style={styles.recordingIndicator}>
            <Sparkles color="#3b82f6" size={16} />
            <Text style={styles.recordingText}>Escutando...</Text>
          </View>
        )}
      </View>

      {isReloading && (
        <View style={styles.reloadingOverlay}>
          <ActivityIndicator size="small" color="#3b82f6" />
        </View>
      )}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    paddingTop: Platform.OS === 'web' ? 0 : Constants.default.statusBarHeight,
  },
  webview: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  reloadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  voiceContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'web' ? 20 : 50,
    right: 20,
    alignItems: 'center',
  },
  voiceButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  voiceButtonActive: {
    backgroundColor: '#ef4444',
    transform: [{ scale: 1.1 }],
  },
  recordingIndicator: {
    position: 'absolute',
    bottom: 70,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 4,
  },
  recordingText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#3b82f6',
  }
});

