import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/lihat_booking/domain/entities/lihat_booking.dart';
import 'package:pawcare/features/lihat_booking/domain/repositories/lihat_booking_repository.dart';

class GetLihatBookingsUseCase {
  final LihatBookingRepository repository;

  GetLihatBookingsUseCase({required this.repository});

  Future<Either<Failure, List<LihatBooking>>> call({String? status}) {
    return repository.getBookings(status: status);
  }
}

class GetLihatBookingDetailUseCase {
  final LihatBookingRepository repository;

  GetLihatBookingDetailUseCase({required this.repository});

  Future<Either<Failure, LihatBooking>> call(String id) {
    return repository.getBookingDetail(id);
  }
}

class UploadLihatBookingPaymentProofUseCase {
  final LihatBookingRepository repository;

  UploadLihatBookingPaymentProofUseCase({required this.repository});

  Future<Either<Failure, LihatBooking>> call({
    required String id,
    required String paymentProofPath,
  }) {
    return repository.uploadPaymentProof(
      id: id,
      paymentProofPath: paymentProofPath,
    );
  }
}
