import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/kategori/data/datasources/kategori_remote_datasource.dart';
import 'package:pawcare/features/kategori/domain/entities/kategori.dart';
import 'package:pawcare/features/kategori/domain/repositories/kategori_repository.dart';

class KategoriRepositoryImpl implements KategoriRepository {
  final KategoriRemoteDataSource remoteDataSource;

  KategoriRepositoryImpl({required this.remoteDataSource});

  @override
  Future<Either<Failure, KategoriData>> getKategori() async {
    try {
      final result = await remoteDataSource.getKategori();
      return Right(result);
    } on Exception catch (error) {
      return Left(
        ServerFailure(error.toString().replaceFirst('Exception: ', '')),
      );
    }
  }

  @override
  Future<Either<Failure, CategoryDetailData>> getCategoryDetail({
    required String categoryId,
    required String categoryName,
    required String categoryType,
    required String targetValue,
    String? search,
  }) async {
    try {
      final result = await remoteDataSource.getCategoryDetail(
        categoryId: categoryId,
        categoryName: categoryName,
        categoryType: categoryType,
        targetValue: targetValue,
        search: search,
      );
      return Right(result);
    } on Exception catch (error) {
      return Left(
        ServerFailure(error.toString().replaceFirst('Exception: ', '')),
      );
    }
  }
}
