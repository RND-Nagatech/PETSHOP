import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';

import 'package:pawcare/features/home/domain/entities/home.dart';

abstract class HomeRepository {
  Future<Either<Failure, HomeData>> getHome();
}
