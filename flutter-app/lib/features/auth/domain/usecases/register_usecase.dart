import 'package:dartz/dartz.dart';
import '../../../../core/error/failures.dart';
import '../entities/auth_response_entity.dart';
import '../repositories/auth_repository.dart';

class RegisterUseCase {
  final AuthRepository repository;

  RegisterUseCase({required this.repository});

  Future<Either<Failure, AuthResponseEntity>> call({
    required String email,
    required String password,
    required String name,
    String? phone,
    String? gender,
  }) async {
    return repository.register(
      email: email,
      password: password,
      name: name,
      phone: phone,
      gender: gender,
    );
  }
}
