# XMage mobile

An Expo app around the web client, for phones. It shows the same phone screen the browser does, held either way: the
game has a layout for a phone held upright and one for sideways, and hides the status bar while it is up.

    npm install
    npx expo start                                          # scan the code with Expo Go
    EXPO_PUBLIC_XMAGE_URL=http://myserver:8080 npx expo start   # another server than xmageprism.com
    npm test && npm run lint && npx tsc --noEmit

Links to other sites open in the phone's browser. The app retries every 3 seconds until the server answers.
Store builds go through EAS (`npx eas build`), which needs an Expo account.
