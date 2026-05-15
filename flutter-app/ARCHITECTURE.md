# 🏗️ Architecture Documentation

Deep dive into PawCare's Clean Architecture implementation.

## 📐 Clean Architecture Principles

### The Dependency Rule
**Dependencies point inward**: Outer layers depend on inner layers, never the reverse.

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │  ← UI, BLoC, Pages, Widgets
│  ┌───────────────────────────────────┐  │
│  │       Domain Layer                │  │  ← Entities, UseCases, Repositories (interfaces)
│  │  ┌─────────────────────────────┐  │  │
│  │  │      Data Layer             │  │  │  ← Models, DataSources, Repositories (impl)
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

## 🎯 Layer Responsibilities

### 1. Domain Layer (Business Logic)
**Location**: `lib/features/[feature]/domain/`

**Purpose**: Pure business logic, independent of frameworks and UI.

**Components**:

#### Entities
Pure Dart classes representing business objects.
```dart
class UserEntity extends Equatable {
  final String id;
  final String email;
  final String name;
  // No JSON, no framework dependencies
}
```

#### Repository Interfaces
Abstract contracts for data operations.
```dart
abstract class AuthRepository {
  Future<Either<Failure, AuthResponseEntity>> login({
    required String identifier,
    required String password,
  });
}
```

#### Use Cases
Single-responsibility business operations.
```dart
class LoginUseCase {
  final AuthRepository repository;
  
  Future<Either<Failure, AuthResponseEntity>> call({
    required String identifier,
    required String password,
  }) async {
    return await repository.login(
      identifier: identifier,
      password: password,
    );
  }
}
```

**Rules**:
- ✅ No Flutter imports
- ✅ No external dependencies (except Equatable, Dartz)
- ✅ Pure business logic only
- ✅ Framework-agnostic

### 2. Data Layer (Data Management)
**Location**: `lib/features/[feature]/data/`

**Purpose**: Handle data from various sources (API, database, cache).

**Components**:

#### Models
Data transfer objects with JSON serialization.
```dart
@freezed
class UserModel with _$UserModel {
  const UserModel._();
  
  const factory UserModel({
    required String id,
    required String email,
    String? name,
  }) = _UserModel;
  
  factory UserModel.fromJson(Map<String, dynamic> json) =>
      _$UserModelFromJson(json);
  
  // Convert to domain entity
  UserEntity toEntity() {
    return UserEntity(
      id: id,
      email: email,
      name: name,
    );
  }
}
```

#### DataSources
Handle raw data operations (API calls, database queries).
```dart
abstract class AuthRemoteDataSource {
  Future<AuthResponseModel> login({
    required String identifier,
    required String password,
  });
}

class AuthRemoteDataSourceImpl implements AuthRemoteDataSource {
  final DioClient dioClient;
  
  @override
  Future<AuthResponseModel> login({
    required String identifier,
    required String password,
  }) async {
    final response = await dioClient.post('/auth/login', data: {...});
    return AuthResponseModel.fromJson(response.data['data']);
  }
}
```

#### Repository Implementations
Implement domain repository interfaces.
```dart
class AuthRepositoryImpl implements AuthRepository {
  final AuthRemoteDataSource remoteDataSource;
  final StorageService storageService;
  
  @override
  Future<Either<Failure, AuthResponseEntity>> login({
    required String identifier,
    required String password,
  }) async {
    try {
      final result = await remoteDataSource.login(
        identifier: identifier,
        password: password,
      );
      
      // Save tokens
      await storageService.saveAccessToken(result.accessToken);
      
      return Right(result.toEntity());
    } on Exception catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }
}
```

**Rules**:
- ✅ Implements domain interfaces
- ✅ Handles data conversion (Model ↔ Entity)
- ✅ Manages errors and exceptions
- ✅ No business logic

### 3. Presentation Layer (UI)
**Location**: `lib/features/[feature]/presentation/`

**Purpose**: Display data and handle user interactions.

**Components**:

#### BLoC (Business Logic Component)
Manages UI state using events and states.

**Events** (User actions):
```dart
@freezed
class AuthEvent with _$AuthEvent {
  const factory AuthEvent.loginRequested({
    required String identifier,
    required String password,
  }) = LoginRequested;
}
```

**States** (UI states):
```dart
@freezed
class AuthState with _$AuthState {
  const factory AuthState.initial() = AuthInitial;
  const factory AuthState.loading() = AuthLoading;
  const factory AuthState.authenticated({
    required UserEntity user,
  }) = AuthAuthenticated;
  const factory AuthState.error({
    required String message,
  }) = AuthError;
}
```

**BLoC** (Event → UseCase → State):
```dart
class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final LoginUseCase loginUseCase;
  
  AuthBloc({required this.loginUseCase}) 
      : super(const AuthState.initial()) {
    on<LoginRequested>(_onLoginRequested);
  }
  
  Future<void> _onLoginRequested(
    LoginRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(const AuthState.loading());
    
    final result = await loginUseCase(
      identifier: event.identifier,
      password: event.password,
    );
    
    result.fold(
      (failure) => emit(AuthState.error(message: failure.message)),
      (authResponse) => emit(AuthState.authenticated(user: authResponse.user)),
    );
  }
}
```

#### Pages
Screen-level widgets.
```dart
class LoginPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (context) => getIt<AuthBloc>(),
      child: BlocConsumer<AuthBloc, AuthState>(
        listener: (context, state) {
          state.maybeWhen(
            authenticated: (user) => context.go('/home'),
            error: (message) => showSnackBar(message),
            orElse: () {},
          );
        },
        builder: (context, state) {
          return Scaffold(
            body: _buildBody(state),
          );
        },
      ),
    );
  }
}
```

#### Widgets
Reusable UI components.
```dart
class AppButton extends StatelessWidget {
  final String text;
  final VoidCallback? onPressed;
  final bool isLoading;
  
  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        gradient: AppColors.primaryGradient,
        borderRadius: BorderRadius.circular(16.r),
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: isLoading ? null : onPressed,
          child: Center(
            child: isLoading
                ? CircularProgressIndicator()
                : Text(text),
          ),
        ),
      ),
    );
  }
}
```

**Rules**:
- ✅ No business logic
- ✅ Only dispatch events
- ✅ React to state changes
- ✅ Keep widgets simple and focused

## 🔄 Data Flow Example

### Login Flow

```
1. User taps "Masuk" button
   ↓
2. LoginPage dispatches LoginRequested event
   context.read<AuthBloc>().add(
     AuthEvent.loginRequested(
       identifier: email,
       password: password,
     ),
   )
   ↓
3. AuthBloc receives event
   on<LoginRequested>(_onLoginRequested)
   ↓
4. AuthBloc emits loading state
   emit(const AuthState.loading())
   ↓
5. AuthBloc calls LoginUseCase
   final result = await loginUseCase(...)
   ↓
6. LoginUseCase calls AuthRepository
   return await repository.login(...)
   ↓
7. AuthRepositoryImpl calls AuthRemoteDataSource
   final result = await remoteDataSource.login(...)
   ↓
8. AuthRemoteDataSource makes API call
   final response = await dioClient.post('/auth/login', ...)
   ↓
9. Response converted to AuthResponseModel
   return AuthResponseModel.fromJson(response.data)
   ↓
10. AuthRepositoryImpl saves tokens
    await storageService.saveAccessToken(result.accessToken)
    ↓
11. Model converted to Entity
    return Right(result.toEntity())
    ↓
12. AuthBloc emits authenticated state
    emit(AuthState.authenticated(user: authResponse.user))
    ↓
13. LoginPage reacts to state
    listener: (context, state) {
      state.maybeWhen(
        authenticated: (user) => context.go('/home'),
        ...
      )
    }
    ↓
14. User navigated to home screen
```

## 🎨 Design Patterns

### 1. Repository Pattern
Abstracts data sources behind a clean interface.

**Benefits**:
- Easy to swap data sources
- Testable (mock repositories)
- Single source of truth

### 2. Use Case Pattern
Each business operation is a separate class.

**Benefits**:
- Single Responsibility Principle
- Reusable business logic
- Easy to test

### 3. BLoC Pattern
Separates business logic from UI.

**Benefits**:
- Reactive programming
- Testable business logic
- Clear separation of concerns

### 4. Dependency Injection
Loose coupling using GetIt.

**Benefits**:
- Easy to test (inject mocks)
- Flexible architecture
- Clear dependencies

### 5. Either Pattern (Dartz)
Functional error handling.

**Benefits**:
- Explicit error handling
- Type-safe
- No exceptions in business logic

```dart
// Success case
return Right(authResponse);

// Failure case
return Left(ServerFailure('Login failed'));

// Usage
result.fold(
  (failure) => handleError(failure),
  (success) => handleSuccess(success),
);
```

## 🧪 Testing Strategy

### Unit Tests
Test business logic in isolation.

```dart
// Test UseCase
test('should return AuthResponseEntity when login succeeds', () async {
  // Arrange
  when(mockRepository.login(...)).thenAnswer((_) async => Right(authResponse));
  
  // Act
  final result = await loginUseCase(identifier: '...', password: '...');
  
  // Assert
  expect(result, Right(authResponse));
  verify(mockRepository.login(...));
});
```

### Widget Tests
Test UI components.

```dart
testWidgets('should display loading indicator when state is loading', (tester) async {
  // Arrange
  when(mockAuthBloc.state).thenReturn(const AuthState.loading());
  
  // Act
  await tester.pumpWidget(LoginPage());
  
  // Assert
  expect(find.byType(CircularProgressIndicator), findsOneWidget);
});
```

### Integration Tests
Test complete user flows.

```dart
testWidgets('should navigate to home after successful login', (tester) async {
  // Arrange
  await tester.pumpWidget(MyApp());
  
  // Act
  await tester.enterText(find.byKey(Key('email')), 'test@example.com');
  await tester.enterText(find.byKey(Key('password')), 'password123');
  await tester.tap(find.byKey(Key('loginButton')));
  await tester.pumpAndSettle();
  
  // Assert
  expect(find.text('Home'), findsOneWidget);
});
```

## 📦 Dependency Management

### GetIt Configuration
```dart
// Core
getIt.registerLazySingleton<Dio>(() => Dio(...));
getIt.registerLazySingleton<DioClient>(() => DioClient(...));
getIt.registerLazySingleton<StorageService>(() => StorageService(...));

// Data Layer
getIt.registerLazySingleton<AuthRemoteDataSource>(
  () => AuthRemoteDataSourceImpl(dioClient: getIt()),
);

// Domain Layer
getIt.registerLazySingleton<AuthRepository>(
  () => AuthRepositoryImpl(
    remoteDataSource: getIt(),
    storageService: getIt(),
  ),
);

getIt.registerLazySingleton<LoginUseCase>(
  () => LoginUseCase(repository: getIt()),
);

// Presentation Layer
getIt.registerFactory<AuthBloc>(
  () => AuthBloc(loginUseCase: getIt()),
);
```

## 🔐 Error Handling

### Failure Classes
```dart
abstract class Failure extends Equatable {
  final String message;
  const Failure(this.message);
}

class ServerFailure extends Failure {
  const ServerFailure(super.message);
}

class NetworkFailure extends Failure {
  const NetworkFailure(super.message);
}

class CacheFailure extends Failure {
  const CacheFailure(super.message);
}
```

### Error Flow
```
Exception in DataSource
  ↓
Caught in Repository
  ↓
Converted to Failure
  ↓
Returned as Left(Failure)
  ↓
Handled in BLoC
  ↓
Emitted as Error State
  ↓
Displayed in UI
```

## 🚀 Scalability

### Adding New Features
1. Create feature directory
2. Implement domain layer (entities, repositories, use cases)
3. Implement data layer (models, data sources, repository impl)
4. Implement presentation layer (bloc, pages, widgets)
5. Register dependencies in injector
6. Add routes

### Modifying Existing Features
1. Update domain entities if needed
2. Update data models
3. Update use cases
4. Update BLoC events/states
5. Update UI

## ✅ Architecture Benefits

1. **Testability**: Each layer can be tested independently
2. **Maintainability**: Clear separation of concerns
3. **Scalability**: Easy to add new features
4. **Flexibility**: Easy to swap implementations
5. **Reusability**: Business logic can be reused
6. **Independence**: UI, business logic, and data are decoupled

---

This architecture ensures a robust, maintainable, and scalable application! 🏗️
