# 🚀 Quick Start Guide

Get PawCare up and running in 5 minutes!

## ⚡ Fast Setup (macOS/Linux)

```bash
cd flutter-app

# Run automated setup
./scripts/setup.sh

# Add your assets (see below)

# Run the app
flutter run
```

## 📋 Prerequisites Checklist

- [ ] Flutter SDK installed (`flutter --version`)
- [ ] Emulator/simulator running or device connected
- [ ] Assets prepared (images, fonts, icons)

## 🎨 Required Assets

### 1. Copy Pet Image
```bash
cp "../APK PETSHOP/aset login .png" assets/images/login_pet.png
```

### 2. Download Poppins Font
Visit: https://fonts.google.com/specimen/Poppins

Download and extract these files to `assets/fonts/`:
- Poppins-Regular.ttf
- Poppins-Medium.ttf
- Poppins-SemiBold.ttf
- Poppins-Bold.ttf

### 3. Social Login Icons (SVG)
Download from https://simpleicons.org/ and save to `assets/svg/`:
- google.svg
- facebook.svg
- apple.svg

## 🔧 Manual Setup (Windows or Step-by-Step)

```bash
# 1. Navigate to project
cd flutter-app

# 2. Install dependencies
flutter pub get

# 3. Generate code
flutter pub run build_runner build --delete-conflicting-outputs

# 4. Add assets (see above)

# 5. Configure backend URL
# Edit: lib/core/constants/app_constants.dart
# Change: static const String baseUrl = 'YOUR_URL/api';

# 6. Run the app
flutter run
```

## 🎯 Common Commands

```bash
# Install dependencies
flutter pub get

# Generate code (one-time)
./scripts/generate.sh
# or
flutter pub run build_runner build --delete-conflicting-outputs

# Watch mode (auto-regenerate)
./scripts/watch.sh
# or
flutter pub run build_runner watch

# Run app
flutter run

# Run on specific device
flutter run -d <device-id>

# List devices
flutter devices

# Hot reload (while running)
# Press 'r' in terminal

# Hot restart (while running)
# Press 'R' in terminal

# Clean build
flutter clean && flutter pub get

# Build APK
flutter build apk --release

# Run tests
flutter test
```

## 🐛 Quick Troubleshooting

### "Waiting for another flutter command..."
```bash
killall -9 dart
rm -rf ~/.flutter-devtools/
```

### "Code generation not working"
```bash
flutter clean
flutter pub get
flutter pub run build_runner clean
flutter pub run build_runner build --delete-conflicting-outputs
```

### "Assets not found"
1. Check files exist in `assets/` directories
2. Verify `pubspec.yaml` asset declarations
3. Run `flutter clean && flutter pub get`

### "Gradle build failed" (Android)
```bash
cd android
./gradlew clean
cd ..
flutter clean
flutter pub get
```

## 📱 Running on Devices

### Android Emulator
```bash
# Start emulator from Android Studio or:
emulator -avd <avd-name>

# Then run:
flutter run
```

### iOS Simulator (macOS only)
```bash
# Start simulator:
open -a Simulator

# Then run:
flutter run
```

### Physical Device
1. Enable USB debugging (Android) or trust computer (iOS)
2. Connect device via USB
3. Run: `flutter devices` to verify
4. Run: `flutter run`

## 🎨 What You'll See

After successful setup, the login screen will display:

✅ Soft purple gradient background
✅ Decorative paw print elements
✅ PawCare logo and tagline
✅ Hero pet image (dog/cat)
✅ Elegant white card with rounded top corners
✅ "Selamat datang!" welcome text
✅ Email/phone input field
✅ Password input field with visibility toggle
✅ Gradient purple login button
✅ Social login buttons (Google, Facebook, Apple)
✅ "Belum punya akun?" register link

## 🔗 Backend Configuration

### Development (Local)
```dart
// lib/core/constants/app_constants.dart
static const String baseUrl = 'http://10.0.2.2:3000/api'; // Android emulator
static const String baseUrl = 'http://localhost:3000/api'; // iOS simulator
```

### Production
```dart
static const String baseUrl = 'https://api.pawcare.com/api';
```

## 📚 Next Steps

1. ✅ Complete setup
2. ✅ Run the app
3. 📖 Read `README.md` for architecture details
4. 📖 Read `PROJECT_STRUCTURE.md` for file organization
5. 🧪 Write tests
6. 🚀 Build features

## 💡 Pro Tips

1. **Use Watch Mode**: Run `./scripts/watch.sh` in a separate terminal during development
2. **Hot Reload**: Press `r` for instant UI updates (no restart needed)
3. **DevTools**: Run `flutter pub global activate devtools` for debugging
4. **VS Code**: Install Flutter extension for better DX
5. **Android Studio**: Use for emulator management

## 🆘 Need Help?

- 📖 Full setup guide: `SETUP_GUIDE.md`
- 🏗️ Architecture details: `README.md`
- 📁 File structure: `PROJECT_STRUCTURE.md`
- 🐛 Issues: Check troubleshooting section above

## ✅ Verification

Your setup is complete when:
- [ ] `flutter doctor` shows no critical issues
- [ ] All dependencies installed
- [ ] Code generated successfully
- [ ] Assets in place
- [ ] App runs without errors
- [ ] Login screen displays correctly

---

**Ready to build something amazing! 🐾**
