import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:pawcare/features/auth/domain/usecases/login_usecase.dart';
import 'package:pawcare/features/auth/domain/usecases/register_usecase.dart';
import 'package:pawcare/features/auth/presentation/bloc/auth_event.dart';
import 'package:pawcare/features/auth/presentation/bloc/auth_state.dart';

class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final LoginUseCase loginUseCase;
  final RegisterUseCase registerUseCase;

  AuthBloc({
    required this.loginUseCase,
    required this.registerUseCase,
  }) : super(const AuthState.initial()) {
    on<LoginRequested>(_onLoginRequested);
    on<RegisterRequested>(_onRegisterRequested);
    on<LogoutRequested>(_onLogoutRequested);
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

  Future<void> _onRegisterRequested(
    RegisterRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(const AuthState.loading());

    final result = await registerUseCase(
      email: event.email,
      password: event.password,
      name: event.name,
      phone: event.phone,
      gender: event.gender,
    );

    result.fold(
      (failure) => emit(AuthState.error(message: failure.message)),
      (authResponse) => emit(AuthState.authenticated(user: authResponse.user)),
    );
  }

  Future<void> _onLogoutRequested(
    LogoutRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(const AuthState.unauthenticated());
  }
}
