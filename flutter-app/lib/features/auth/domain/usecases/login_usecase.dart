import 'package:dartz/dartz.dart';
import '../../../../core/error/failures.dart';
import '../entities/auth_response_entity.dart';
import '../repositories/auth_repository.dart';

class LoginUseCase {
  final AuthRepository repository;
  
  LoginUseCase({required this.repository});
  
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
