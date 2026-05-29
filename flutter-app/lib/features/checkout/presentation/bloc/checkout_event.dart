part of 'checkout_bloc.dart';

sealed class CheckoutEvent extends Equatable {
  const CheckoutEvent();

  @override
  List<Object?> get props => [];
}

class CheckoutRequested extends CheckoutEvent {
  const CheckoutRequested();
}

class CheckoutStepChanged extends CheckoutEvent {
  final int step;

  const CheckoutStepChanged(this.step);

  @override
  List<Object?> get props => [step];
}

class CheckoutPaymentMethodChanged extends CheckoutEvent {
  final String paymentMethod;

  const CheckoutPaymentMethodChanged(this.paymentMethod);

  @override
  List<Object?> get props => [paymentMethod];
}

class CheckoutPaymentProofChanged extends CheckoutEvent {
  final String path;

  const CheckoutPaymentProofChanged(this.path);

  @override
  List<Object?> get props => [path];
}

class CheckoutPaymentProofCleared extends CheckoutEvent {
  const CheckoutPaymentProofCleared();
}

class CheckoutSubmitted extends CheckoutEvent {
  const CheckoutSubmitted();
}
