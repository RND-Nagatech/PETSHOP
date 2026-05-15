part of 'kategori_bloc.dart';

sealed class KategoriEvent extends Equatable {
  const KategoriEvent();

  @override
  List<Object?> get props => [];
}

class KategoriRequested extends KategoriEvent {
  const KategoriRequested();
}

class KategoriRefreshed extends KategoriEvent {
  const KategoriRefreshed();
}

class CategoryDetailRequested extends KategoriEvent {
  final String categoryId;
  final String categoryName;
  final String categoryType;
  final String targetValue;
  final String? search;

  const CategoryDetailRequested({
    required this.categoryId,
    required this.categoryName,
    required this.categoryType,
    required this.targetValue,
    this.search,
  });

  @override
  List<Object?> get props => [
        categoryId,
        categoryName,
        categoryType,
        targetValue,
        search,
      ];
}

class CategoryDetailSearched extends CategoryDetailRequested {
  const CategoryDetailSearched({
    required super.categoryId,
    required super.categoryName,
    required super.categoryType,
    required super.targetValue,
    super.search,
  });
}
