import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:pawcare/features/kategori/domain/entities/kategori.dart';
import 'package:pawcare/features/kategori/domain/usecases/kategori_usecase.dart';

part 'kategori_event.dart';
part 'kategori_state.dart';

class KategoriBloc extends Bloc<KategoriEvent, KategoriState> {
  final GetKategoriUseCase getKategoriUseCase;
  final GetCategoryDetailUseCase getCategoryDetailUseCase;

  KategoriBloc({
    required this.getKategoriUseCase,
    required this.getCategoryDetailUseCase,
  }) : super(const KategoriInitial()) {
    on<KategoriRequested>(_onKategoriRequested);
    on<KategoriRefreshed>(_onKategoriRefreshed);
    on<CategoryDetailRequested>(_onCategoryDetailRequested);
    on<CategoryDetailSearched>(_onCategoryDetailSearched);
  }

  Future<void> _onKategoriRequested(
    KategoriRequested event,
    Emitter<KategoriState> emit,
  ) async {
    emit(const KategoriLoading());
    await _loadKategori(emit);
  }

  Future<void> _onKategoriRefreshed(
    KategoriRefreshed event,
    Emitter<KategoriState> emit,
  ) async {
    await _loadKategori(emit);
  }

  Future<void> _loadKategori(Emitter<KategoriState> emit) async {
    final result = await getKategoriUseCase();
    result.fold(
      (failure) => emit(KategoriError(failure.message)),
      (data) => emit(KategoriLoaded(data)),
    );
  }

  Future<void> _onCategoryDetailRequested(
    CategoryDetailRequested event,
    Emitter<KategoriState> emit,
  ) async {
    emit(const CategoryDetailLoading());
    await _loadCategoryDetail(
      emit,
      categoryId: event.categoryId,
      categoryName: event.categoryName,
      categoryType: event.categoryType,
      targetValue: event.targetValue,
      search: event.search,
    );
  }

  Future<void> _onCategoryDetailSearched(
    CategoryDetailSearched event,
    Emitter<KategoriState> emit,
  ) async {
    await _loadCategoryDetail(
      emit,
      categoryId: event.categoryId,
      categoryName: event.categoryName,
      categoryType: event.categoryType,
      targetValue: event.targetValue,
      search: event.search,
    );
  }

  Future<void> _loadCategoryDetail(
    Emitter<KategoriState> emit, {
    required String categoryId,
    required String categoryName,
    required String categoryType,
    required String targetValue,
    String? search,
  }) async {
    final result = await getCategoryDetailUseCase(
      categoryId: categoryId,
      categoryName: categoryName,
      categoryType: categoryType,
      targetValue: targetValue,
      search: search,
    );
    result.fold(
      (failure) => emit(CategoryDetailError(failure.message)),
      (data) => emit(CategoryDetailLoaded(data)),
    );
  }
}
