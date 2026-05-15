# PawCare - Petshop & Grooming Mobile App

A premium Flutter mobile application for PawCare Petshop & Grooming built with Clean Architecture, BLoC pattern, and modern UI/UX design.

## 🎨 Design Philosophy

This application follows a **premium, modern, and elegant** design system with:
- Soft purple gradients and pastel themes
- Rounded corners and floating cards
- Subtle shadows and decorative elements
- Responsive scaling with ScreenUtil
- Pixel-perfect implementation matching design references

## 🏗️ Architecture

### Clean Architecture Layers

```
lib/
├── core/                    # Core utilities and shared resources
│   ├── constants/          # App-wide constants
│   ├── theme/              # Theme system (colors, text styles, theme)
│   ├── network/            # Dio client and network configuration
│   ├── services/           # Core services (storage, etc.)
│   ├── widgets/            # Reusable UI components
│   ├── router/             # Navigation configuration
│   ├── error/              # Error handling
│   └── injector.dart       # Dependency injection setup
│
├── features/               # Feature modules
│   └── auth/              # Authentication feature
│       ├── data/          # Data layer
│       │   ├── datasources/    # Remote/local data sources
│       │   ├── models/         # Data models with JSON serialization
│       │   └── repositories/   # Repository implementations
│       │
│       ├── domain/        # Domain layer
│       │   ├── entities/       # Business entities
│       │   ├── repositories/   # Repository interfaces
│       │   └── usecases/       # Business logic use cases
│       │
│       └── presentation/  # Presentation layer
│           ├── bloc/           # BLoC state management
│           ├── pages/          # Screen widgets
│           └── widgets/        # Feature-specific widgets
│
└── main.dart              # Application entry point
```

## 📦 Tech Stack

### Core Dependencies
- **flutter_bloc** (^8.1.3) - State management
- **freezed** (^2.4.5) - Code generation for immutable classes
- **get_it** (^7.6.4) - Dependency injection
- **dio** (^5.4.0) - HTTP client
- **go_router** (^12.1.1) - Declarative routing
- **dartz** (^0.10.1) - Functional programming (Either, Option)

### UI & Design
- **flutter_screenutil** (^5.9.0) - Responsive UI scaling
- **flutter_svg** (^2.0.9) - SVG rendering
- **cached_network_image** (^3.3.0) - Image caching
- **google_fonts** (^6.1.0) - Poppins font family

### Storage
- **shared_preferences** (^2.2.2) - Local key-value storage
- **flutter_secure_storage** (^9.0.0) - Secure token storage

## 🎨 Design System

### Colors
- **Primary Purple**: `#5B2EFF`
- **Secondary Purple**: `#7B61FF`
- **Soft Purple**: `#EFE8FF`
- **Background**: `#F7F5FC`
- **Text Primary**: `#111827`
- **Text Secondary**: `#6B7280`

### Typography
All text uses **Poppins** font family with various weights:
- Regular (400)
- Medium (500)
- SemiBold (600)
- Bold (700)

### UI Components
- **AppButton** - Primary, secondary, outlined, and text button variants
- **AppTextField** - Styled input fields with validation
- **SocialLoginButton** - Google, Facebook, Apple login buttons
- **AuthCardContainer** - Floating card with rounded top corners
- **PawBackground** - Decorative background with gradients and paw prints

## 🚀 Getting Started

### Prerequisites
- Flutter SDK (>=3.0.0)
- Dart SDK (>=3.0.0)
- iOS/Android development environment

### Installation

1. **Clone the repository**
```bash
cd flutter-app
```

2. **Install dependencies**
```bash
flutter pub get
```

3. **Generate code**
```bash
flutter pub run build_runner build --delete-conflicting-outputs
```

4. **Add assets**
Place the following assets in their respective directories:
- `assets/images/login_pet.png` - Hero pet image for login screen
- `assets/images/logo.png` - App logo
- `assets/svg/google.svg` - Google icon
- `assets/svg/facebook.svg` - Facebook icon
- `assets/svg/apple.svg` - Apple icon
- `assets/fonts/Poppins-*.ttf` - Poppins font files

5. **Configure backend URL**
Update the `baseUrl` in `lib/core/constants/app_constants.dart`:
```dart
static const String baseUrl = 'YOUR_BACKEND_URL/api';
```

6. **Run the app**
```bash
flutter run
```

## 📱 Features

### Authentication Module
- ✅ Login with email/phone and password
- ✅ Social login (Google, Facebook, Apple)
- ✅ Registration
- ✅ Forgot password
- ✅ Token management with auto-refresh
- ✅ Secure storage for sensitive data

### UI Features
- ✅ Pixel-perfect login page matching design reference
- ✅ Responsive layout with ScreenUtil
- ✅ Smooth animations and transitions
- ✅ Form validation
- ✅ Loading states
- ✅ Error handling with user feedback
- ✅ Premium gradient buttons
- ✅ Decorative background elements

## 🔧 Configuration

### Environment Variables
Create `.env` files for different environments:
- `.env.development`
- `.env.staging`
- `.env.production`

### Dependency Injection
All dependencies are registered in `lib/core/injector.dart` using GetIt.

## 📝 Code Generation

This project uses code generation for:
- **Freezed**: Immutable state/event classes
- **JSON Serializable**: Model serialization
- **Injectable**: Dependency injection

Run code generation:
```bash
# Watch mode (auto-regenerate on changes)
flutter pub run build_runner watch

# One-time generation
flutter pub run build_runner build --delete-conflicting-outputs
```

## 🧪 Testing

```bash
# Run all tests
flutter test

# Run with coverage
flutter test --coverage
```

## 📦 Build

### Android
```bash
flutter build apk --release
flutter build appbundle --release
```

### iOS
```bash
flutter build ios --release
```

## 🎯 Project Structure Highlights

### State Management Pattern
```dart
// Event
AuthEvent.loginRequested(identifier: '...', password: '...')

// State
AuthState.loading()
AuthState.authenticated(user: user)
AuthState.error(message: '...')

// BLoC
class AuthBloc extends Bloc<AuthEvent, AuthState> { ... }
```

### Repository Pattern
```dart
// Interface (Domain Layer)
abstract class AuthRepository {
  Future<Either<Failure, AuthResponseEntity>> login(...);
}

// Implementation (Data Layer)
class AuthRepositoryImpl implements AuthRepository {
  final AuthRemoteDataSource remoteDataSource;
  // ...
}
```

### Use Case Pattern
```dart
class LoginUseCase {
  final AuthRepository repository;
  
  Future<Either<Failure, AuthResponseEntity>> call({
    required String identifier,
    required String password,
  }) async {
    return await repository.login(...);
  }
}
```

## 🎨 UI Customization

### Modifying Theme
Edit files in `lib/core/theme/`:
- `app_colors.dart` - Color palette
- `app_text_styles.dart` - Typography
- `app_theme.dart` - Material theme configuration

### Creating New Widgets
Place reusable widgets in `lib/core/widgets/` and feature-specific widgets in their respective feature folders.

## 📄 License

This project is proprietary software for PawCare Petshop & Grooming.

## 👥 Contributors

Built with ❤️ for PawCare

---

**Note**: This is a production-ready Flutter application following industry best practices and clean architecture principles.
