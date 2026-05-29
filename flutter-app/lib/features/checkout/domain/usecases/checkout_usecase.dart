import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/checkout/domain/entities/checkout.dart';
import 'package:pawcare/features/checkout/domain/repositories/checkout_repository.dart';

class GetCheckoutUseCase {
  final CheckoutRepository repository;

  GetCheckoutUseCase({required this.repository});

  Future<Either<Failure, CheckoutData>> call() => repository.getCheckout();
}

class SubmitCheckoutUseCase {
  final CheckoutRepository repository;

  SubmitCheckoutUseCase({required this.repository});

  Future<Either<Failure, CheckoutOrder>> call({
    required String paymentMethod,
    String? paymentProofPath,
  }) {
    return repository.submitCheckout(
      paymentMethod: paymentMethod,
      paymentProofPath: paymentProofPath,
    );
  }
}
