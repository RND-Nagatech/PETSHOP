# PawCare Flutter App - Project Structure

Complete overview of the project architecture and file organization.

## 📁 Directory Structure

```
flutter-app/
│
├── lib/                                    # Main source code
│   ├── core/                              # Core utilities and shared resources
│   │   ├── constants/                     # Application constants
│   │   │   ├── app_constants.dart        # General app constants
│   │   │   └── asset_constants.dart      # Asset path constants
│   │   │
│   │   ├── error/                        # Error handling
│   │   │   └── failures.dart             # Failure classes
│   │   │
│   │   ├── network/                      # Network layer
│   │   │   └── dio_client.dart           # Dio HTTP client wrapper
│   │   │
│   │   ├── router/                       # Navigation
│   │   │   ├── app_router.dart           # GoRouter configuration
│   │   │   └── route_names.dart          # Route name constants
│   │   │
│   │   ├── services/                     # Core services
│   │   │   └── storage_service.dart      # Local storage service
│   │   │
│   │   ├── theme/                        # Design system
│   │   │   ├── app_colors.dart           # Color palette
│   │   │   ├── app_text_styles.dart      # Typography
│   │   │   └── app_theme.dart            # Material theme
│   │   │
│   │   ├── widgets/                      # Reusable widgets
│   │   │   ├── app_button.dart           # Custom button component
│   │   │   ├── app_text_field.dart       # Custom text field
│   │   │   ├── auth_card_container.dart  # Auth card wrapper
│   │   │   ├── paw_background.dart       # Decorative background
│   │   │   └── social_login_button.dart  # Social login buttons
│   │   │
│   │   └── injector.dart                 # Dependency injection setup
│   │
│   ├── features/                          # Feature modules
│   │   └── auth/                         # Authentication feature
│   │       │
│   │       ├── data/                     # Data layer
│   │       │   ├── datasources/          # Data sources
│   │       │   │   └── auth_remote_datasource.dart
│   │       │   │
│   │       │   ├── models/               # Data models
│   │       │   │   ├── auth_response_model.dart
│   │       │   │   ├── auth_response_model.freezed.dart
│   │       │   │   ├── auth_response_model.g.dart
│   │       │   │   ├── user_model.dart
│   │       │   │   ├── user_model.freezed.dart
│   │       │   │   └── user_model.g.dart
│   │       │   │
│   │       │   └── repositories/         # Repository implementations
│   │       │       └── auth_repository_impl.dart
│   │       │
│   │       ├── domain/                   # Domain layer
│   │       │   ├── entities/             # Business entities
│   │       │   │   ├── auth_response_entity.dart
│   │       │   │   └── user_entity.dart
│   │       │   │
│   │       │   ├── repositories/         # Repository interfaces
│   │       │   │   └── auth_repository.dart
│   │       │   │
│   │       │   └── usecases/            # Use cases
│   │       │       └── login_usecase.dart
│   │       │
│   │       └── presentation/             # Presentation layer
│   │           ├── bloc/                 # BLoC state management
│   │           │   ├── auth_bloc.dart
│   │           │   ├── auth_event.dart
│   │           │   ├── auth_event.freezed.dart
│   │           │   ├── auth_state.dart
│   │           │   └── auth_state.freezed.dart
│   │           │
│   │           ├── pages/                # Screen widgets
│   │           │   ├── login_page.dart
│   │           │   └── register_page.dart
│   │           │
│   │           └── widgets/              # Feature-specific widgets
│   │
│   └── main.dart                         # Application entry point
│
├── assets/                                # Static assets
│   ├── fonts/                            # Font files
│   │   ├── Poppins-Regular.ttf
│   │   ├── Poppins-Medium.ttf
│   │   ├── Poppins-SemiBold.ttf
│   │   └── Poppins-Bold.ttf
│   │
│   ├── images/                           # Image assets
│   │   ├── login_pet.png
│   │   ├── logo.png
│   │   └── paw_pattern.png
│   │
│   ├── icons/                            # Icon assets (PNG)
│   │
│   └── svg/                              # SVG assets
│       ├── google.svg
│       ├── facebook.svg
│       ├── apple.svg
│       └── paw.svg
│
├── scripts/                               # Utility scripts
│   ├── setup.sh                          # Initial setup script
│   ├── generate.sh                       # Code generation script
│   └── watch.sh                          # Watch mode script
│
├── test/                                  # Test files
│   └── widget_test.dart
│
├── .gitignore                            # Git ignore rules
├── analysis_options.yaml                 # Dart analyzer configuration
├── pubspec.yaml                          # Package dependencies
├── README.md                             # Project documentation
├── SETUP_GUIDE.md                        # Setup instructions
└── PROJECT_STRUCTURE.md                  # This file
```

## 🏗️ Architecture Layers

### 1. Core Layer (`lib/core/`)
Shared utilities and resources used across the entire application.

**Responsibilities:**
- Theme and styling
- Network configuration
- Routing
- Dependency injection
- Reusable widgets
- Constants and utilities

### 2. Features Layer (`lib/features/`)
Feature-specific code organized by domain.

Each feature follows Clean Architecture with three layers:

#### Data Layer (`data/`)
- **DataSources**: API calls, local database operations
- **Models**: Data transfer objects with JSON serialization
- **Repositories**: Implementation of domain repository interfaces

#### Domain Layer (`domain/`)
- **Entities**: Pure business objects
- **Repositories**: Abstract interfaces
- **UseCases**: Business logic operations

#### Presentation Layer (`presentation/`)
- **BLoC**: State management (events, states, bloc)
- **Pages**: Screen widgets
- **Widgets**: Feature-specific UI components

## 📦 Key Files Explained

### Entry Point
- **`main.dart`**: App initialization, dependency injection, and root widget

### Dependency Injection
- **`core/injector.dart`**: GetIt configuration for all dependencies

### Routing
- **`core/router/app_router.dart`**: GoRouter configuration
- **`core/router/route_names.dart`**: Route path constants

### Theme System
- **`core/theme/app_colors.dart`**: Color palette and gradients
- **`core/theme/app_text_styles.dart`**: Typography definitions
- **`core/theme/app_theme.dart`**: Material theme configuration

### Network Layer
- **`core/network/dio_client.dart`**: HTTP client with interceptors

### Storage
- **`core/services/storage_service.dart`**: SharedPreferences + SecureStorage wrapper

### Reusable Widgets
- **`core/widgets/app_button.dart`**: Customizable button component
- **`core/widgets/app_text_field.dart`**: Form input component
- **`core/widgets/social_login_button.dart`**: Social auth buttons
- **`core/widgets/auth_card_container.dart`**: Floating card container
- **`core/widgets/paw_background.dart`**: Decorative background

## 🔄 Data Flow

```
User Interaction
      ↓
   UI (Page)
      ↓
   BLoC (Event)
      ↓
   UseCase
      ↓
   Repository (Interface)
      ↓
   Repository (Implementation)
      ↓
   DataSource
      ↓
   API / Storage
      ↓
   Model
      ↓
   Entity
      ↓
   BLoC (State)
      ↓
   UI (Update)
```

## 🎯 Design Patterns Used

### 1. Clean Architecture
Separation of concerns with clear boundaries between layers.

### 2. Repository Pattern
Abstract data sources behind repository interfaces.

### 3. BLoC Pattern
Reactive state management with events and states.

### 4. Dependency Injection
Loose coupling using GetIt service locator.

### 5. Use Case Pattern
Single responsibility for each business operation.

### 6. Factory Pattern
Model factories for entity conversion.

## 📝 Code Generation

### Freezed
Generates immutable classes with:
- Copy methods
- Equality operators
- toString methods
- Union types for states/events

**Files**: `*.freezed.dart`

### JSON Serializable
Generates JSON serialization code:
- fromJson constructors
- toJson methods

**Files**: `*.g.dart`

## 🧪 Testing Strategy

```
test/
├── unit/                    # Unit tests
│   ├── core/
│   └── features/
│       └── auth/
│           ├── data/
│           ├── domain/
│           └── presentation/
│
├── widget/                  # Widget tests
│   └── features/
│       └── auth/
│
└── integration/             # Integration tests
    └── auth_flow_test.dart
```

## 📱 Feature Modules

### Auth Feature
**Location**: `lib/features/auth/`

**Screens**:
- Login Page
- Register Page
- Forgot Password Page (planned)

**Use Cases**:
- Login
- Register
- Logout
- Refresh Token
- Forgot Password
- Reset Password

**State Management**:
- AuthBloc with events and states

## 🎨 UI Components Hierarchy

```
PawBackground (Decorative layer)
  └── SafeArea
      └── Column
          ├── Top Section (Logo + Hero Image)
          └── AuthCardContainer
              └── Form Content
                  ├── Welcome Text
                  ├── AppTextField (Email/Phone)
                  ├── AppTextField (Password)
                  ├── AppButton (Login)
                  ├── Divider
                  ├── SocialLoginButton (x3)
                  └── Register Link
```

## 🔐 Security Considerations

1. **Secure Storage**: Tokens stored in FlutterSecureStorage
2. **Token Refresh**: Automatic token refresh on 401
3. **Input Validation**: Form validation on all inputs
4. **HTTPS Only**: Production API calls use HTTPS
5. **No Hardcoded Secrets**: Environment-based configuration

## 🚀 Scalability

### Adding New Features
1. Create feature directory in `lib/features/`
2. Implement data, domain, and presentation layers
3. Register dependencies in `injector.dart`
4. Add routes in `app_router.dart`

### Adding New Screens
1. Create page in `features/[feature]/presentation/pages/`
2. Add route in `route_names.dart`
3. Configure route in `app_router.dart`

### Adding New Widgets
- **Reusable**: Place in `lib/core/widgets/`
- **Feature-specific**: Place in `lib/features/[feature]/presentation/widgets/`

## 📚 Best Practices

1. **Naming Conventions**:
   - Files: `snake_case.dart`
   - Classes: `PascalCase`
   - Variables: `camelCase`
   - Constants: `camelCase` or `SCREAMING_SNAKE_CASE`

2. **Code Organization**:
   - One class per file
   - Group related files in directories
   - Use barrel files (`index.dart`) for exports

3. **State Management**:
   - Keep business logic in BLoC
   - UI should only dispatch events and react to states
   - No business logic in widgets

4. **Error Handling**:
   - Use Either<Failure, Success> pattern
   - Handle errors at repository level
   - Display user-friendly messages in UI

5. **Testing**:
   - Write unit tests for use cases
   - Write widget tests for UI components
   - Write integration tests for user flows

## 🔧 Configuration Files

- **`pubspec.yaml`**: Dependencies and assets
- **`analysis_options.yaml`**: Linter rules
- **`.gitignore`**: Git ignore patterns
- **`README.md`**: Project overview
- **`SETUP_GUIDE.md`**: Setup instructions

---

This structure ensures:
- ✅ Maintainability
- ✅ Scalability
- ✅ Testability
- ✅ Separation of concerns
- ✅ Clean code principles
