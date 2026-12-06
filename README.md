# IronLog

A private, offline gym tracker: tap the muscles you're training, log sets, rest timer, routines,
goals, strength charts and animated form demos. No account, no tracking: data stays on your phone.

## Install

**iPhone:** open **https://jugraj9.github.io/gymlogs/** in Safari â†’ Share â†’ **Add to Home Screen**.

**Android:** download **[IronLog.apk](https://jugraj9.github.io/gymlogs/IronLog.apk)** on your phone,
open it, and allow "Install unknown apps" for your browser when asked. Needs Android 10 or newer.

## Build the APK

`android/build.ps1` builds `IronLog.apk` with the Android SDK (build-tools 35) and a JDK 17.
The signing key is kept outside this repo; Android only installs updates signed with the same key.
