// The web client's phone screen in an app window. The server stays where it is, this only needs its address:
// EXPO_PUBLIC_XMAGE_URL=http://host:8080 npx expo start
import { useRef, useState } from 'react'
import { Linking, StyleSheet } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import * as ScreenOrientation from 'expo-screen-orientation'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { WebView } from 'react-native-webview'
import { staysInApp, WATCH_GAME } from './links'

const URL = process.env.EXPO_PUBLIC_XMAGE_URL || 'https://xmageprism.com'
const BG = '#0b0d12'

export default function App() {
  const [inGame, setInGame] = useState(false)
  const view = useRef<WebView<object>>(null)

  const onMessage = (data: string) => {
    const game = data === 'game'
    setInGame(game)
    // the game screen is made for a phone held sideways; the lobby and deck editor work either way
    if (game) ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE)
    else ScreenOrientation.unlockAsync()
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['top', 'left', 'right', 'bottom']}>
        <StatusBar style="light" hidden={inGame} />
        <WebView<object>
          ref={view}
          source={{ uri: URL }}
          style={styles.root}
          originWhitelist={['*']}
          injectedJavaScript={WATCH_GAME}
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
