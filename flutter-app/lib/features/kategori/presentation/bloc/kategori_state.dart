part of 'kategori_bloc.dart';

sealed class KategoriState extends Equatable {
  const KategoriState();

  @override
  List<Object?> get props => [];
}

class KategoriInitial extends KategoriState {
  const KategoriInitial();
}

class KategoriLoading extends KategoriState {
  const KategoriLoading();
}

class KategoriLoaded extends KategoriState {
  final KategoriData data;

  const KategoriLoaded(this.data);

  @override
  List<Object?> get props => [data];
}

class KategoriError extends KategoriState {
  final String message;

  const KategoriError(this.message);

  @override
  List<Object?> get props => [message];
}

class CategoryDetailLoading extends KategoriState {
  const CategoryDetailLoading();
}

class CategoryDetailLoaded extends KategoriState {
  final CategoryDetailData data;

  const CategoryDetailLoaded(this.data);

  @override
  List<Object?> get props => [data];
}

class CategoryDetailError extends KategoriState {
  final String message;

  const CategoryDetailError(this.message);

  @override
  List<Object?> get props => [message];
}
