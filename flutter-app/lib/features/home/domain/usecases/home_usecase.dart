import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';

import 'package:pawcare/features/home/domain/entities/home.dart';
import 'package:pawcare/features/home/domain/repositories/home_repository.dart';

class GetHomeUseCase {
  final HomeRepository repository;

  GetHomeUseCase({required this.repository});

  Future<Either<Failure, HomeData>> call() {
    return repository.getHome();
  }
}
