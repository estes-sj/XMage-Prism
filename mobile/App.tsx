// The web client's phone screen in an app window. The server stays where it is, this only needs its address:
// EXPO_PUBLIC_XMAGE_URL=http://host:8080 npx expo start
import { useRef, useState } from 'react'
import { Linking, StyleSheet } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { WebView } from 'react-native-webview'
import { staysInApp, WATCH_GAME } from './links'

const URL = process.env.EXPO_PUBLIC_XMAGE_URL || 'https://xmageprism.com'
const BG = '#0b0d12'

// The page runs under the notch and the home bar, and its own CSS (safe-area-inset) keeps the controls clear of them.
const FULL_HEIGHT = `document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1.0, viewport-fit=cover');`

export default function App() {
  const [inGame, setInGame] = useState(false)
  const view = useRef<WebView<object>>(null)

  // the game has a layout for each way the phone is held, so it turns freely; only the status bar goes for the game
  const onMessage = (data: string) => setInGame(data === 'game')

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['left', 'right']}>
        <StatusBar style="light" hidden={inGame} />
        <WebView<object>
          ref={view}
          source={{ uri: URL }}
          style={styles.root}
          originWhitelist={['*']}
          injectedJavaScript={FULL_HEIGHT + WATCH_GAME}
          onMessage={(e) => onMessage(e.nativeEvent.data)}
          onShouldStartLoadWithRequest={(r) => {
            if (staysInApp(r.url, URL, r.isTopFrame ?? true)) return true
            Linking.openURL(r.url)
            return false
          }}
          // like the desktop window: try again every 3 seconds until the server answers
          onError={() => setTimeout(() => view.current?.reload(), 3000)}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          allowsBackForwardNavigationGestures
          pullToRefreshEnabled={false}
          overScrollMode="never"
          bounces={false}
          setSupportMultipleWindows={false}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: BG } })
