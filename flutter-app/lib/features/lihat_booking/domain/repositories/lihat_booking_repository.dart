import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/lihat_booking/domain/entities/lihat_booking.dart';

abstract class LihatBookingRepository {
  Future<Either<Failure, List<LihatBooking>>> getBookings({String? status});
  Future<Either<Failure, LihatBooking>> getBookingDetail(String id);
  Future<Either<Failure, LihatBooking>> uploadPaymentProof({
    required String id,
    required String paymentProofPath,
  });
}
