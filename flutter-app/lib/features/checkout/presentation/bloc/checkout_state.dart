part of 'checkout_bloc.dart';

enum CheckoutStatus { initial, loading, ready, success, failure }

class CheckoutState extends Equatable {
  final CheckoutStatus status;
  final CheckoutData? data;
  final CheckoutOrder? order;
  final int step;
  final String paymentMethod;
  final bool isSubmitting;
  final String paymentProofPath;
  final String errorMessage;

  const CheckoutState({
    this.status = CheckoutStatus.initial,
    this.data,
    this.order,
    this.step = 1,
    this.paymentMethod = 'qris',
    this.isSubmitting = false,
    this.paymentProofPath = '',
    this.errorMessage = '',
  });

  CheckoutState copyWith({
    CheckoutStatus? status,
    CheckoutData? data,
    CheckoutOrder? order,
    int? step,
    String? paymentMethod,
    bool? isSubmitting,
    String? paymentProofPath,
    String? errorMessage,
  }) {
    return CheckoutState(
      status: status ?? this.status,
      data: data ?? this.data,
      order: order ?? this.order,
      step: step ?? this.step,
      paymentMethod: paymentMethod ?? this.paymentMethod,
      isSubmitting: isSubmitting ?? this.isSubmitting,
      paymentProofPath: paymentProofPath ?? this.paymentProofPath,
      errorMessage: errorMessage ?? this.errorMessage,
    );
  }

  @override
  List<Object?> get props => [
        status,
        data,
        order,
        step,
        paymentMethod,
        isSubmitting,
        paymentProofPath,
        errorMessage,
      ];
}
