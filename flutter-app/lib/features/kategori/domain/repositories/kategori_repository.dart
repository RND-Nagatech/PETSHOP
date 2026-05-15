import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/kategori/domain/entities/kategori.dart';

abstract class KategoriRepository {
  Future<Either<Failure, KategoriData>> getKategori();
  Future<Either<Failure, CategoryDetailData>> getCategoryDetail({
    required String categoryId,
    required String categoryName,
    required String categoryType,
    required String targetValue,
    String? search,
  });
}
