# 🚀 Android Quick Reference

## ✅ Android Setup Status: COMPLETE

---

## 🎯 Quick Commands

### Build & Run
```bash
# Run on connected device/emulator
flutter run

# Run in release mode
flutter run --release

# Run on specific device
flutter devices
flutter run -d <device-id>
```

### Clean & Rebuild
```bash
# Clean Flutter build
flutter clean

# Get dependencies
flutter pub get

# Clean Gradle cache
cd android && ./gradlew clean && cd ..

# Full clean rebuild
flutter clean && flutter pub get && flutter run
```

### Build APK
```bash
# Debug APK
flutter build apk --debug

# Release APK
flutter build apk --release

# Split APKs by ABI
flutter build apk --split-per-abi
```

### Build App Bundle (for Play Store)
```bash
flutter build appbundle --release
```

---

## 📱 Android Configuration

### App Details
- **App Name**: PawCare
- **Package**: com.pawcare.app
- **Min SDK**: 21 (Android 5.0+)
- **Target SDK**: Latest

### Key Files
```
android/
├── app/
│   ├── src/main/
│   │   ├── AndroidManifest.xml          # App manifest
│   │   └── kotlin/com/pawcare/app/
│   │       └── MainActivity.kt          # Main activity
│   └── build.gradle.kts                 # App-level build config
├── build.gradle.kts                     # Project-level build config
├── settings.gradle.kts                  # Gradle settings
└── gradle.properties                    # Gradle properties
```

---

## 🔧 Common Tasks

### Change App Name
Edit `android/app/src/main/AndroidManifest.xml`:
```xml
<application
    android:label="Your App Name"
    ...>
```

### Change Package Name
1. Update `android/app/build.gradle.kts`:
   ```kotlin
   namespace = "com.your.package"
   applicationId = "com.your.package"
   ```

2. Move MainActivity to new package structure

3. Update MainActivity.kt package declaration

### Add Permissions
Edit `android/app/src/main/AndroidManifest.xml`:
```xml
<manifest ...>
    <uses-permission android:name="android.permission.CAMERA"/>
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>
    ...
</manifest>
```

### Change Min SDK
Edit `android/app/build.gradle.kts`:
```kotlin
defaultConfig {
    minSdk = 23  // Change this
    ...
}
```

---

## 🐛 Troubleshooting

### Build Fails
```bash
# 1. Clean everything
flutter clean
cd android && ./gradlew clean && cd ..

# 2. Get dependencies
flutter pub get

# 3. Stop Gradle daemon
cd android && ./gradlew --stop && cd ..

# 4. Try again
flutter run
```

### "SDK location not found"
Create `android/local.properties`:
```properties
sdk.dir=/Users/YOUR_USERNAME/Library/Android/sdk
flutter.sdk=/opt/homebrew/share/flutter
```

### Gradle Sync Issues
```bash
cd android
./gradlew --refresh-dependencies
./gradlew clean
cd ..
flutter clean
flutter pub get
```

### Hot Reload Not Working
```bash
# Press 'R' in terminal for hot restart
# Or
flutter run --hot
```

---

## 📦 Asset Management

### Current Setup
Assets are loaded via Google Fonts package (automatic download).

### To Add Local Fonts
1. Place fonts in `assets/fonts/`
2. Uncomment font section in `pubspec.yaml`
3. Run `flutter pub get`

### To Add Images
1. Place images in `assets/images/`
2. Already declared in `pubspec.yaml`
3. Use in code:
   ```dart
   Image.asset('assets/images/your_image.png')
   ```

---

## 🔐 Release Signing (Production)

### 1. Create Keystore
```bash
keytool -genkey -v -keystore ~/pawcare-key.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias pawcare
```

### 2. Create key.properties
Create `android/key.properties`:
```properties
storePassword=your_store_password
keyPassword=your_key_password
keyAlias=pawcare
storeFile=/path/to/pawcare-key.jks
```

### 3. Update build.gradle.kts
Add signing config to `android/app/build.gradle.kts`

### 4. Build Release
```bash
flutter build appbundle --release
```

---

## 📊 Useful Commands

### Check Flutter Setup
```bash
flutter doctor -v
```

### List Devices
```bash
flutter devices
```

### Check App Size
```bash
flutter build apk --analyze-size
```

### Run Tests
```bash
flutter test
```

### Generate Code
```bash
flutter pub run build_runner build --delete-conflicting-outputs
```

---

## 🎯 Development Workflow

### 1. Start Development
```bash
# Connect device or start emulator
flutter devices

# Run app
flutter run

# Hot reload: press 'r'
# Hot restart: press 'R'
# Quit: press 'q'
```

### 2. Make Changes
- Edit Dart files in `lib/`
- Press 'r' for hot reload
- Press 'R' for hot restart

### 3. Debug
```bash
# Run with verbose logging
flutter run -v

# Run with DevTools
flutter run --devtools
```

### 4. Build for Testing
```bash
# Debug APK
flutter build apk --debug

# Install on device
adb install build/app/outputs/flutter-apk/app-debug.apk
```

---

## ✅ Verification

### Check Android Setup
```bash
# Should show no issues
flutter doctor

# Should list Android devices
flutter devices

# Should build successfully
flutter build apk --debug
```

### Test on Device
```bash
# 1. Connect Android device via USB
# 2. Enable USB debugging on device
# 3. Run:
flutter run
```

---

## 📚 Resources

- [Flutter Android Setup](https://docs.flutter.dev/get-started/install/macos#android-setup)
- [Android Developer Guide](https://developer.android.com/guide)
- [Flutter Deployment](https://docs.flutter.dev/deployment/android)

---

**Status**: ✅ Ready for Development

**Last Updated**: 2026-05-14
