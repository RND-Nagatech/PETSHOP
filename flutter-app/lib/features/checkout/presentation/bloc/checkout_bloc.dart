import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:pawcare/features/checkout/domain/entities/checkout.dart';
import 'package:pawcare/features/checkout/domain/usecases/checkout_usecase.dart';

part 'checkout_event.dart';
part 'checkout_state.dart';

class CheckoutBloc extends Bloc<CheckoutEvent, CheckoutState> {
  final GetCheckoutUseCase getCheckoutUseCase;
  final SubmitCheckoutUseCase submitCheckoutUseCase;

  CheckoutBloc({
    required this.getCheckoutUseCase,
    required this.submitCheckoutUseCase,
  }) : super(const CheckoutState()) {
    on<CheckoutRequested>(_onRequested);
    on<CheckoutStepChanged>(_onStepChanged);
    on<CheckoutPaymentMethodChanged>(_onPaymentMethodChanged);
    on<CheckoutPaymentProofChanged>(_onPaymentProofChanged);
    on<CheckoutPaymentProofCleared>(_onPaymentProofCleared);
    on<CheckoutSubmitted>(_onSubmitted);
  }

  Future<void> _onRequested(
    CheckoutRequested event,
    Emitter<CheckoutState> emit,
  ) async {
    emit(state.copyWith(status: CheckoutStatus.loading, errorMessage: ''));
    final result = await getCheckoutUseCase();
    result.fold(
      (failure) => emit(
        state.copyWith(
          status: CheckoutStatus.failure,
          errorMessage: failure.message,
        ),
      ),
      (data) => emit(
        state.copyWith(status: CheckoutStatus.ready, data: data),
      ),
    );
  }

  void _onStepChanged(
    CheckoutStepChanged event,
    Emitter<CheckoutState> emit,
  ) {
    emit(state.copyWith(step: event.step.clamp(1, 3)));
  }

  void _onPaymentMethodChanged(
    CheckoutPaymentMethodChanged event,
    Emitter<CheckoutState> emit,
  ) {
    emit(state.copyWith(paymentMethod: event.paymentMethod));
  }

  void _onPaymentProofChanged(
    CheckoutPaymentProofChanged event,
    Emitter<CheckoutState> emit,
  ) {
    emit(state.copyWith(paymentProofPath: event.path, errorMessage: ''));
  }

  void _onPaymentProofCleared(
    CheckoutPaymentProofCleared event,
    Emitter<CheckoutState> emit,
  ) {
    emit(state.copyWith(paymentProofPath: '', errorMessage: ''));
  }

  Future<void> _onSubmitted(
    CheckoutSubmitted event,
    Emitter<CheckoutState> emit,
  ) async {
    if (state.isSubmitting) return;
    if (state.paymentMethod == 'qris' && state.paymentProofPath.isEmpty) {
      emit(
        state.copyWith(
          errorMessage: 'Upload bukti transfer QRIS terlebih dahulu.',
        ),
      );
      return;
    }
    emit(state.copyWith(isSubmitting: true, errorMessage: ''));
    final result = await submitCheckoutUseCase(
      paymentMethod: state.paymentMethod,
      paymentProofPath: state.paymentProofPath,
    );
    result.fold(
      (failure) => emit(
        state.copyWith(
          isSubmitting: false,
          status: CheckoutStatus.failure,
          errorMessage: failure.message,
        ),
      ),
      (order) => emit(
        state.copyWith(
          isSubmitting: false,
          status: CheckoutStatus.success,
          step: 3,
          order: order,
        ),
      ),
    );
  }
}
