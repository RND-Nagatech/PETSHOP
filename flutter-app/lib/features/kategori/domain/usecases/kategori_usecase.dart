import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/kategori/domain/entities/kategori.dart';
import 'package:pawcare/features/kategori/domain/repositories/kategori_repository.dart';

class GetKategoriUseCase {
  final KategoriRepository repository;

  GetKategoriUseCase({required this.repository});

  Future<Either<Failure, KategoriData>> call() {
    return repository.getKategori();
  }
}

class GetCategoryDetailUseCase {
  final KategoriRepository repository;

  GetCategoryDetailUseCase({required this.repository});

  Future<Either<Failure, CategoryDetailData>> call({
    required String categoryId,
    required String categoryName,
    required String categoryType,
    required String targetValue,
    String? search,
  }) {
    return repository.getCategoryDetail(
      categoryId: categoryId,
      categoryName: categoryName,
      categoryType: categoryType,
      targetValue: targetValue,
      search: search,
    );
  }
}
