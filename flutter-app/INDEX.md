# 📚 PawCare Flutter App - Documentation Index

Welcome to the PawCare Flutter application! This index will guide you to the right documentation based on your needs.

## 🚀 Getting Started

### I want to run the app quickly
→ **[QUICK_START.md](QUICK_START.md)** - 5-minute setup guide

### I need detailed setup instructions
→ **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Step-by-step setup with troubleshooting

### I want to understand the project
→ **[README.md](README.md)** - Project overview and architecture

## 📖 Understanding the Project

### What is this project about?
→ **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Complete project overview

### How is the code organized?
→ **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - File and folder structure

### What architecture is used?
→ **[ARCHITECTURE.md](ARCHITECTURE.md)** - Clean Architecture deep dive

### What features are available?
→ **[FEATURES.md](FEATURES.md)** - Feature list and roadmap

## 🎨 Design & UI

### Design System
- **Colors**: See `lib/core/theme/app_colors.dart`
- **Typography**: See `lib/core/theme/app_text_styles.dart`
- **Theme**: See `lib/core/theme/app_theme.dart`

### UI Components
- **Buttons**: `lib/core/widgets/app_button.dart`
- **Text Fields**: `lib/core/widgets/app_text_field.dart`
- **Social Login**: `lib/core/widgets/social_login_button.dart`
- **Containers**: `lib/core/widgets/auth_card_container.dart`
- **Background**: `lib/core/widgets/paw_background.dart`

### Assets
→ **[assets/README.md](assets/README.md)** - Required assets and sources

## 🏗️ Architecture & Code

### Clean Architecture Layers

#### Domain Layer (Business Logic)
```
lib/features/[feature]/domain/
├── entities/      # Business objects
├── repositories/  # Repository interfaces
└── usecases/      # Business operations
```

#### Data Layer (Data Management)
```
lib/features/[feature]/data/
├── datasources/   # API/Database operations
├── models/        # Data models with JSON
└── repositories/  # Repository implementations
```

#### Presentation Layer (UI)
```
lib/features/[feature]/presentation/
├── bloc/          # State management
├── pages/         # Screens
└── widgets/       # UI components
```

### Core Utilities
```
lib/core/
├── constants/     # App constants
├── error/         # Error handling
├── network/       # HTTP client
├── router/        # Navigation
├── services/      # Core services
├── theme/         # Design system
└── widgets/       # Reusable components
```

## 🔧 Development

### Running the App
```bash
# Quick start
./scripts/setup.sh
flutter run

# Manual
flutter pub get
flutter pub run build_runner build --delete-conflicting-outputs
flutter run
```

### Code Generation
```bash
# One-time
./scripts/generate.sh

# Watch mode
./scripts/watch.sh
```

### Testing
```bash
flutter test
flutter test --coverage
```

### Building
```bash
# Android
flutter build apk --release
flutter build appbundle --release

# iOS
flutter build ios --release
```

## 📱 Features

### ✅ Implemented
- [x] Login screen with premium UI
- [x] Authentication logic with BLoC
- [x] Token management
- [x] Secure storage
- [x] Design system
- [x] Reusable components

### 🚧 In Progress
- [ ] Register screen
- [ ] Forgot password

### 📋 Planned
- [ ] Home screen
- [ ] Product listing
- [ ] Shopping cart
- [ ] Grooming booking
- [ ] Order management
- [ ] Pet profiles
- [ ] Notifications

See **[FEATURES.md](FEATURES.md)** for complete roadmap.

## 🎯 Common Tasks

### Adding a New Feature
1. Create feature directory in `lib/features/`
2. Implement domain layer (entities, repositories, use cases)
3. Implement data layer (models, data sources, repository impl)
4. Implement presentation layer (bloc, pages, widgets)
5. Register dependencies in `lib/core/injector.dart`
6. Add routes in `lib/core/router/app_router.dart`

### Adding a New Screen
1. Create page in `lib/features/[feature]/presentation/pages/`
2. Add route name in `lib/core/router/route_names.dart`
3. Configure route in `lib/core/router/app_router.dart`

### Adding a New Widget
- **Reusable**: Place in `lib/core/widgets/`
- **Feature-specific**: Place in `lib/features/[feature]/presentation/widgets/`

### Modifying Theme
- **Colors**: Edit `lib/core/theme/app_colors.dart`
- **Typography**: Edit `lib/core/theme/app_text_styles.dart`
- **Theme**: Edit `lib/core/theme/app_theme.dart`

### Adding Dependencies
1. Add to `pubspec.yaml`
2. Run `flutter pub get`
3. If code generation needed: `./scripts/generate.sh`

## 🐛 Troubleshooting

### Common Issues

#### "Waiting for another flutter command..."
```bash
killall -9 dart
rm -rf ~/.flutter-devtools/
```

#### "Code generation not working"
```bash
flutter clean
flutter pub get
flutter pub run build_runner clean
flutter pub run build_runner build --delete-conflicting-outputs
```

#### "Assets not found"
1. Check files exist in `assets/` directories
2. Verify `pubspec.yaml` asset declarations
3. Run `flutter clean && flutter pub get`

#### "Gradle build failed"
```bash
cd android
./gradlew clean
cd ..
flutter clean
flutter pub get
```

See **[SETUP_GUIDE.md](SETUP_GUIDE.md)** for more troubleshooting.

## 📚 Learning Resources

### Internal Documentation
- **Architecture**: [ARCHITECTURE.md](ARCHITECTURE.md)
- **Structure**: [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)
- **Features**: [FEATURES.md](FEATURES.md)

### External Resources
- [Flutter Documentation](https://flutter.dev/docs)
- [Dart Language Tour](https://dart.dev/guides/language/language-tour)
- [BLoC Library](https://bloclibrary.dev/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Freezed Package](https://pub.dev/packages/freezed)
- [GoRouter](https://pub.dev/packages/go_router)

## 🔍 Quick Reference

### File Locations

| What | Where |
|------|-------|
| App entry point | `lib/main.dart` |
| DI setup | `lib/core/injector.dart` |
| Routes | `lib/core/router/app_router.dart` |
| Theme | `lib/core/theme/` |
| Constants | `lib/core/constants/` |
| Widgets | `lib/core/widgets/` |
| Auth feature | `lib/features/auth/` |
| Login page | `lib/features/auth/presentation/pages/login_page.dart` |
| Auth BLoC | `lib/features/auth/presentation/bloc/auth_bloc.dart` |

### Key Commands

| Task | Command |
|------|---------|
| Install dependencies | `flutter pub get` |
| Generate code | `./scripts/generate.sh` |
| Watch mode | `./scripts/watch.sh` |
| Run app | `flutter run` |
| Run tests | `flutter test` |
| Build APK | `flutter build apk --release` |
| Clean | `flutter clean` |
| Check setup | `flutter doctor` |

### Important Files

| File | Purpose |
|------|---------|
| `pubspec.yaml` | Dependencies and assets |
| `analysis_options.yaml` | Linter rules |
| `.gitignore` | Git ignore patterns |
| `lib/main.dart` | App entry point |
| `lib/core/injector.dart` | Dependency injection |

## 🎨 Design Reference

### Colors
- Primary Purple: `#5B2EFF`
- Secondary Purple: `#7B61FF`
- Soft Purple: `#EFE8FF`
- Background: `#F7F5FC`

### Typography
- Font: Poppins
- Weights: Regular, Medium, SemiBold, Bold
- Sizes: 12sp - 32sp (responsive)

### UI Style
- Soft gradients
- Rounded corners (16-32r)
- Subtle shadows
- Floating cards
- Premium feel

## 📞 Support

### Documentation Issues
If you find any issues with the documentation:
1. Check if the information is outdated
2. Verify against the actual code
3. Update the documentation

### Code Issues
If you encounter bugs or issues:
1. Check the troubleshooting section
2. Review the architecture documentation
3. Check the feature implementation

## ✅ Checklist for New Developers

- [ ] Read [QUICK_START.md](QUICK_START.md)
- [ ] Complete setup following [SETUP_GUIDE.md](SETUP_GUIDE.md)
- [ ] Understand architecture from [ARCHITECTURE.md](ARCHITECTURE.md)
- [ ] Review project structure in [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)
- [ ] Explore the codebase
- [ ] Run the app successfully
- [ ] Make a small change and test
- [ ] Read [FEATURES.md](FEATURES.md) for roadmap

## 🎯 Quick Navigation

### For Product Managers
→ [FEATURES.md](FEATURES.md) - Feature roadmap
→ [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Project overview

### For Designers
→ [assets/README.md](assets/README.md) - Asset requirements
→ `lib/core/theme/` - Design system implementation

### For Developers
→ [ARCHITECTURE.md](ARCHITECTURE.md) - Architecture details
→ [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - Code organization
→ [QUICK_START.md](QUICK_START.md) - Get started quickly

### For QA/Testers
→ [FEATURES.md](FEATURES.md) - Feature list
→ [SETUP_GUIDE.md](SETUP_GUIDE.md) - Setup instructions

### For DevOps
→ [SETUP_GUIDE.md](SETUP_GUIDE.md) - Build instructions
→ `scripts/` - Automation scripts

---

## 📝 Documentation Structure

```
flutter-app/
├── INDEX.md                    # This file - Start here!
├── README.md                   # Project overview
├── QUICK_START.md             # 5-minute setup
├── SETUP_GUIDE.md             # Detailed setup
├── PROJECT_SUMMARY.md         # Complete overview
├── PROJECT_STRUCTURE.md       # File organization
├── ARCHITECTURE.md            # Architecture deep dive
├── FEATURES.md                # Feature roadmap
└── assets/README.md           # Asset requirements
```

---

**Welcome to PawCare! 🐾**

Start with [QUICK_START.md](QUICK_START.md) to get up and running in 5 minutes!
