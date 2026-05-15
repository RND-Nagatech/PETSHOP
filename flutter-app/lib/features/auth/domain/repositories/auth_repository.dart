import 'package:dartz/dartz.dart';
import '../../../../core/error/failures.dart';
import '../entities/auth_response_entity.dart';

abstract class AuthRepository {
  Future<Either<Failure, AuthResponseEntity>> login({
    required String identifier,
    required String password,
  });

  Future<Either<Failure, AuthResponseEntity>> register({
    required String email,
    required String password,
    required String name,
    String? phone,
    String? gender,
  });

  Future<Either<Failure, void>> logout();

  Future<Either<Failure, AuthResponseEntity>> refreshToken();

  Future<Either<Failure, void>> forgotPassword({
    required String email,
  });

  Future<Either<Failure, void>> resetPassword({
    required String token,
    required String newPassword,
  });
}
