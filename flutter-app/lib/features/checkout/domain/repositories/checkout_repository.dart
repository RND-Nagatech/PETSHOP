import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';

import 'package:pawcare/features/checkout/domain/entities/checkout.dart';

abstract class CheckoutRepository {
  Future<Either<Failure, CheckoutData>> getCheckout();
  Future<Either<Failure, CheckoutOrder>> submitCheckout({
    required String paymentMethod,
    String? paymentProofPath,
  });
}
