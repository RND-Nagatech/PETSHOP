import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:pawcare/features/pesanan/domain/entities/pesanan.dart';
import 'package:pawcare/features/pesanan/domain/usecases/pesanan_usecase.dart';

part 'pesanan_event.dart';
part 'pesanan_state.dart';

class PesananBloc extends Bloc<PesananEvent, PesananState> {
  final GetPesananUseCase getPesananUseCase;
  final UploadPesananPaymentProofUseCase uploadPaymentProofUseCase;

  PesananBloc({
    required this.getPesananUseCase,
    required this.uploadPaymentProofUseCase,
  }) : super(const PesananState()) {
    on<PesananRequested>(_onRequested);
    on<PesananStatusChanged>(_onStatusChanged);
    on<PesananPaymentProofUploaded>(_onPaymentProofUploaded);
  }

  Future<void> _onRequested(
    PesananRequested event,
    Emitter<PesananState> emit,
  ) async {
    emit(state.copyWith(
      status: PesananLoadStatus.loading,
      errorMessage: '',
      successMessage: '',
    ));
    final result = await getPesananUseCase(status: state.filterStatus);
    result.fold(
      (failure) => emit(state.copyWith(
        status: PesananLoadStatus.failure,
        errorMessage: failure.message,
      )),
      (orders) => emit(state.copyWith(
        status: PesananLoadStatus.success,
        orders: orders,
      )),
    );
  }

  Future<void> _onStatusChanged(
    PesananStatusChanged event,
    Emitter<PesananState> emit,
  ) async {
    emit(state.copyWith(filterStatus: event.status));
    add(const PesananRequested());
  }

  Future<void> _onPaymentProofUploaded(
    PesananPaymentProofUploaded event,
    Emitter<PesananState> emit,
  ) async {
    if (state.payingOrderId.isNotEmpty) return;
    emit(state.copyWith(
      payingOrderId: event.orderId,
      errorMessage: '',
      successMessage: '',
    ));

    final result = await uploadPaymentProofUseCase(
      id: event.orderId,
      paymentProofPath: event.path,
    );

    result.fold(
      (failure) => emit(state.copyWith(
        payingOrderId: '',
        errorMessage: failure.message,
      )),
      (updatedOrder) {
        final nextOrders = state.orders
            .map((order) => order.id == updatedOrder.id ? updatedOrder : order)
            .toList(growable: false);
        emit(state.copyWith(
          payingOrderId: '',
          orders: nextOrders,
          successMessage: 'Bukti pembayaran berhasil diupload.',
        ));
      },
    );
  }
}
