import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';

import 'package:pawcare/features/home/domain/entities/home.dart';
import 'package:pawcare/features/home/domain/repositories/home_repository.dart';
import 'package:pawcare/features/home/data/datasources/home_remote_datasource.dart';

class HomeRepositoryImpl implements HomeRepository {
  final HomeRemoteDataSource remoteDataSource;

  HomeRepositoryImpl({required this.remoteDataSource});

  @override
  Future<Either<Failure, HomeData>> getHome() async {
    try {
      final result = await remoteDataSource.getHome();
      return Right(result);
    } on Exception catch (error) {
      return Left(
          ServerFailure(error.toString().replaceFirst('Exception: ', '')));
    }
  }
}
