# PawCare Flutter App - Setup Guide

Complete step-by-step guide to set up and run the PawCare mobile application.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **Flutter SDK** (3.0.0 or higher)
   ```bash
   flutter --version
   ```
   Download from: https://flutter.dev/docs/get-started/install

2. **Dart SDK** (3.0.0 or higher) - Comes with Flutter

3. **IDE** (Choose one):
   - Android Studio with Flutter plugin
   - VS Code with Flutter extension
   - IntelliJ IDEA with Flutter plugin

4. **Platform-specific tools**:
   - **For Android**: Android Studio, Android SDK
   - **For iOS**: Xcode (macOS only), CocoaPods

## 🚀 Step-by-Step Setup

### Step 1: Verify Flutter Installation

```bash
flutter doctor
```

Fix any issues reported by `flutter doctor` before proceeding.

### Step 2: Navigate to Project Directory

```bash
cd flutter-app
```

### Step 3: Install Dependencies

```bash
flutter pub get
```

This will download all required packages defined in `pubspec.yaml`.

### Step 4: Add Required Assets

#### 4.1 Create Asset Directories

```bash
mkdir -p assets/images assets/icons assets/svg assets/fonts
```

#### 4.2 Add Images

Copy the pet image from the design reference:
```bash
# Copy from the provided design folder
cp "../APK PETSHOP/aset login .png" assets/images/login_pet.png
```

#### 4.3 Download Poppins Font

1. Visit: https://fonts.google.com/specimen/Poppins
2. Download the font family
3. Extract and copy these files to `assets/fonts/`:
   - `Poppins-Regular.ttf`
   - `Poppins-Medium.ttf`
   - `Poppins-SemiBold.ttf`
   - `Poppins-Bold.ttf`

#### 4.4 Add Social Login Icons

Download SVG icons for social login:
- Google: https://simpleicons.org/?q=google
- Facebook: https://simpleicons.org/?q=facebook
- Apple: https://simpleicons.org/?q=apple

Save them as:
- `assets/svg/google.svg`
- `assets/svg/facebook.svg`
- `assets/svg/apple.svg`

### Step 5: Generate Code

Run code generation for Freezed and JSON Serializable:

```bash
flutter pub run build_runner build --delete-conflicting-outputs
```

This generates:
- `*.freezed.dart` files for immutable classes
- `*.g.dart` files for JSON serialization

### Step 6: Configure Backend URL

Edit `lib/core/constants/app_constants.dart`:

```dart
static const String baseUrl = 'http://YOUR_BACKEND_URL/api';
```

Replace with your actual backend URL:
- **Local development**: `http://10.0.2.2:3000/api` (Android emulator)
- **Local development**: `http://localhost:3000/api` (iOS simulator)
- **Production**: `https://api.pawcare.com/api`

### Step 7: Run the Application

#### For Android Emulator:
```bash
flutter run
```

#### For iOS Simulator (macOS only):
```bash
flutter run
```

#### For Physical Device:
```bash
# Enable USB debugging on Android device
flutter run

# For iOS, you need to configure signing in Xcode
open ios/Runner.xcworkspace
```

## 🔧 Development Workflow

### Watch Mode for Code Generation

During development, run this in a separate terminal:

```bash
flutter pub run build_runner watch
```

This automatically regenerates code when you modify files.

### Hot Reload

While the app is running:
- Press `r` in terminal for hot reload
- Press `R` for hot restart
- Press `q` to quit

### Debugging

1. **Enable Debug Mode**:
   - The app runs in debug mode by default
   - Check the debug banner in the top-right corner

2. **View Logs**:
   ```bash
   flutter logs
   ```

3. **DevTools**:
   ```bash
   flutter pub global activate devtools
   flutter pub global run devtools
   ```

## 📱 Platform-Specific Setup

### Android Setup

1. **Update `android/app/build.gradle`**:
   ```gradle
   android {
       compileSdkVersion 34
       
       defaultConfig {
           applicationId "com.pawcare.app"
           minSdkVersion 21
           targetSdkVersion 34
       }
   }
   ```

2. **Internet Permission** (already configured):
   Check `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.INTERNET"/>
   ```

### iOS Setup (macOS only)

1. **Install CocoaPods**:
   ```bash
   sudo gem install cocoapods
   ```

2. **Install iOS dependencies**:
   ```bash
   cd ios
   pod install
   cd ..
   ```

3. **Update `ios/Runner/Info.plist`**:
   Add internet access permissions (already configured).

## 🧪 Testing

### Run Unit Tests

```bash
flutter test
```

### Run with Coverage

```bash
flutter test --coverage
```

### Integration Tests

```bash
flutter test integration_test
```

## 📦 Building for Production

### Android APK

```bash
flutter build apk --release
```

Output: `build/app/outputs/flutter-apk/app-release.apk`

### Android App Bundle (for Play Store)

```bash
flutter build appbundle --release
```

Output: `build/app/outputs/bundle/release/app-release.aab`

### iOS (macOS only)

```bash
flutter build ios --release
```

Then open Xcode to archive and upload to App Store.

## 🐛 Troubleshooting

### Issue: "Waiting for another flutter command to release the startup lock"

```bash
rm -rf ~/.flutter-devtools/
killall -9 dart
```

### Issue: "CocoaPods not installed" (iOS)

```bash
sudo gem install cocoapods
pod setup
```

### Issue: "Gradle build failed" (Android)

```bash
cd android
./gradlew clean
cd ..
flutter clean
flutter pub get
```

### Issue: "Code generation not working"

```bash
flutter clean
flutter pub get
flutter pub run build_runner clean
flutter pub run build_runner build --delete-conflicting-outputs
```

### Issue: "Assets not found"

1. Verify assets exist in correct directories
2. Check `pubspec.yaml` asset declarations
3. Run `flutter clean && flutter pub get`

## 📚 Additional Resources

- [Flutter Documentation](https://flutter.dev/docs)
- [Dart Documentation](https://dart.dev/guides)
- [BLoC Pattern](https://bloclibrary.dev/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

## 🆘 Getting Help

If you encounter issues:

1. Check the error message carefully
2. Run `flutter doctor` to verify setup
3. Check the troubleshooting section above
4. Search for the error on Stack Overflow
5. Check Flutter GitHub issues

## ✅ Verification Checklist

Before running the app, ensure:

- [ ] Flutter SDK installed and in PATH
- [ ] `flutter doctor` shows no critical issues
- [ ] All dependencies installed (`flutter pub get`)
- [ ] Code generated (`build_runner build`)
- [ ] Assets added to correct directories
- [ ] Poppins fonts added
- [ ] Backend URL configured
- [ ] Emulator/simulator running or device connected

## 🎉 Success!

If everything is set up correctly, you should see the beautiful PawCare login screen with:
- Soft purple gradient background
- Decorative paw prints
- Hero pet image
- Elegant login card with rounded corners
- Social login buttons
- Smooth animations

Enjoy developing with PawCare! 🐾
