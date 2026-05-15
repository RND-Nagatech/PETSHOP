import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/core/services/storage_service.dart';
import 'package:pawcare/features/auth/domain/entities/auth_response_entity.dart';
import 'package:pawcare/features/auth/domain/repositories/auth_repository.dart';
import 'package:pawcare/features/auth/data/datasources/auth_remote_datasource.dart';

class AuthRepositoryImpl implements AuthRepository {
  final AuthRemoteDataSource remoteDataSource;
  final StorageService storageService;

  AuthRepositoryImpl({
    required this.remoteDataSource,
    required this.storageService,
  });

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
      await storageService.saveRefreshToken(result.refreshToken);
      await storageService.saveUserData(result.user.toJson());
      await storageService.setLoggedIn(true);

      return Right(result.toEntity());
    } on Exception catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, AuthResponseEntity>> register({
    required String email,
    required String password,
    required String name,
    String? phone,
    String? gender,
  }) async {
    try {
      final result = await remoteDataSource.register(
        email: email,
        password: password,
        name: name,
        phone: phone,
        gender: gender,
      );

      // Save tokens
      await storageService.saveAccessToken(result.accessToken);
      await storageService.saveRefreshToken(result.refreshToken);
      await storageService.saveUserData(result.user.toJson());
      await storageService.setLoggedIn(true);

      return Right(result.toEntity());
    } on Exception catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> logout() async {
    try {
      await remoteDataSource.logout();
      await storageService.clearAll();
      return const Right(null);
    } on Exception catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, AuthResponseEntity>> refreshToken() async {
    try {
      final refreshToken = await storageService.getRefreshToken();
      if (refreshToken == null) {
        return const Left(UnauthorizedFailure('No refresh token found'));
      }

      final result = await remoteDataSource.refreshToken(refreshToken);

      // Save new tokens
      await storageService.saveAccessToken(result.accessToken);
      await storageService.saveRefreshToken(result.refreshToken);

      return Right(result.toEntity());
    } on Exception catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> forgotPassword({
    required String email,
  }) async {
    try {
      await remoteDataSource.forgotPassword(email: email);
      return const Right(null);
    } on Exception catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> resetPassword({
    required String token,
    required String newPassword,
  }) async {
    try {
      await remoteDataSource.resetPassword(
        token: token,
        newPassword: newPassword,
      );
      return const Right(null);
    } on Exception catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }
}
