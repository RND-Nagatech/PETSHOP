import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/booking_layanan/domain/entities/booking_layanan.dart';
import 'package:pawcare/features/booking_layanan/domain/repositories/booking_layanan_repository.dart';

class GetBookingLayananOptionsUseCase {
  final BookingLayananRepository repository;

  GetBookingLayananOptionsUseCase({required this.repository});

  Future<Either<Failure, BookingLayananData>> call() {
    return repository.getBookingOptions();
  }
}

class CreateBookingLayananUseCase {
  final BookingLayananRepository repository;

  CreateBookingLayananUseCase({required this.repository});

  Future<Either<Failure, BookingLayananResult>> call({
    required String petId,
    required List<String> serviceIds,
    required Map<String, int> selectedPriceRuleIndexes,
    required DateTime bookingAt,
    required String deliveryMode,
    required String paymentMethod,
    String? paymentProofPath,
    String? addressId,
    String? notes,
  }) {
    return repository.createBooking(
      petId: petId,
      serviceIds: serviceIds,
      selectedPriceRuleIndexes: selectedPriceRuleIndexes,
      bookingAt: bookingAt,
      deliveryMode: deliveryMode,
      addressId: addressId,
      paymentMethod: paymentMethod,
      paymentProofPath: paymentProofPath,
      notes: notes,
    );
  }
}
