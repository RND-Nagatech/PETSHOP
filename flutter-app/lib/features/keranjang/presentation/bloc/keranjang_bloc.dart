import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';
import 'package:pawcare/features/keranjang/domain/entities/keranjang.dart';
import 'package:pawcare/features/keranjang/domain/usecases/keranjang_usecase.dart';

part 'keranjang_event.dart';
part 'keranjang_state.dart';

class KeranjangBloc extends Bloc<KeranjangEvent, KeranjangState> {
  final GetKeranjangUseCase getKeranjangUseCase;
  final AddKeranjangItemUseCase addKeranjangItemUseCase;
  final UpdateKeranjangItemUseCase updateKeranjangItemUseCase;
  final RemoveKeranjangItemUseCase removeKeranjangItemUseCase;
  final ClearKeranjangUseCase clearKeranjangUseCase;

  KeranjangBloc({
    required this.getKeranjangUseCase,
    required this.addKeranjangItemUseCase,
    required this.updateKeranjangItemUseCase,
    required this.removeKeranjangItemUseCase,
    required this.clearKeranjangUseCase,
  }) : super(const KeranjangInitial()) {
    on<KeranjangRequested>(_onRequested);
    on<KeranjangItemAdded>(_onItemAdded);
    on<KeranjangItemQtyChanged>(_onQtyChanged);
    on<KeranjangItemSelectionChanged>(_onSelectionChanged);
    on<KeranjangItemRemoved>(_onRemoved);
    on<KeranjangCleared>(_onCleared);
  }

  Future<void> _onRequested(
    KeranjangRequested event,
    Emitter<KeranjangState> emit,
  ) async {
    emit(KeranjangLoading(state.keranjang));
    final result = await getKeranjangUseCase();
    result.fold(
      (failure) => emit(
        KeranjangError(message: failure.message, keranjang: state.keranjang),
      ),
      (cart) => emit(KeranjangLoaded(cart)),
    );
  }

  Future<void> _onItemAdded(
    KeranjangItemAdded event,
    Emitter<KeranjangState> emit,
  ) async {
    emit(KeranjangActionLoading(state.keranjang));
    final result = await addKeranjangItemUseCase(
      event.productId,
      qty: event.qty,
    );
    result.fold(
      (failure) => emit(
        KeranjangError(message: failure.message, keranjang: state.keranjang),
      ),
      (cart) => emit(KeranjangLoaded(cart)),
    );
  }

  Future<void> _onQtyChanged(
    KeranjangItemQtyChanged event,
    Emitter<KeranjangState> emit,
  ) async {
    emit(KeranjangActionLoading(state.keranjang));
    final result = await updateKeranjangItemUseCase(
      event.productId,
      qty: event.qty,
    );
    result.fold(
      (failure) => emit(
        KeranjangError(message: failure.message, keranjang: state.keranjang),
      ),
      (cart) => emit(KeranjangLoaded(cart)),
    );
  }

  Future<void> _onSelectionChanged(
    KeranjangItemSelectionChanged event,
    Emitter<KeranjangState> emit,
  ) async {
    emit(KeranjangActionLoading(state.keranjang));
    final result = await updateKeranjangItemUseCase(
      event.productId,
      selected: event.selected,
    );
    result.fold(
      (failure) => emit(
        KeranjangError(message: failure.message, keranjang: state.keranjang),
      ),
      (cart) => emit(KeranjangLoaded(cart)),
    );
  }

  Future<void> _onRemoved(
    KeranjangItemRemoved event,
    Emitter<KeranjangState> emit,
  ) async {
    emit(KeranjangActionLoading(state.keranjang));
    final result = await removeKeranjangItemUseCase(event.productId);
    result.fold(
      (failure) => emit(
        KeranjangError(message: failure.message, keranjang: state.keranjang),
      ),
      (cart) => emit(KeranjangLoaded(cart)),
    );
  }

  Future<void> _onCleared(
    KeranjangCleared event,
    Emitter<KeranjangState> emit,
  ) async {
    emit(KeranjangActionLoading(state.keranjang));
    final result = await clearKeranjangUseCase();
    result.fold(
      (failure) => emit(
        KeranjangError(message: failure.message, keranjang: state.keranjang),
      ),
      (cart) => emit(KeranjangLoaded(cart)),
    );
  }
}
