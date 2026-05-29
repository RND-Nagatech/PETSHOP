import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/booking_layanan/domain/entities/booking_layanan.dart';

abstract class BookingLayananRepository {
  Future<Either<Failure, BookingLayananData>> getBookingOptions();
  Future<Either<Failure, BookingLayananResult>> createBooking({
    required String petId,
    required List<String> serviceIds,
    required Map<String, int> selectedPriceRuleIndexes,
    required DateTime bookingAt,
    required String deliveryMode,
    required String paymentMethod,
    String? paymentProofPath,
    String? addressId,
    String? notes,
  });
}
