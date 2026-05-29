import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/booking_layanan/data/datasources/booking_layanan_remote_datasource.dart';
import 'package:pawcare/features/booking_layanan/domain/entities/booking_layanan.dart';
import 'package:pawcare/features/booking_layanan/domain/repositories/booking_layanan_repository.dart';

class BookingLayananRepositoryImpl implements BookingLayananRepository {
  final BookingLayananRemoteDataSource remoteDataSource;

  BookingLayananRepositoryImpl({required this.remoteDataSource});

  @override
  Future<Either<Failure, BookingLayananData>> getBookingOptions() async {
    try {
      return Right(await remoteDataSource.getBookingOptions());
    } on DioException catch (error) {
      return Left(ServerFailure(_message(error, 'Gagal memuat data booking')));
    } catch (error) {
      return Left(ServerFailure(error.toString()));
    }
  }

  @override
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
  }) async {
    try {
      return Right(await remoteDataSource.createBooking(
        petId: petId,
        serviceIds: serviceIds,
        selectedPriceRuleIndexes: selectedPriceRuleIndexes,
        bookingAt: bookingAt,
        deliveryMode: deliveryMode,
        addressId: addressId,
        paymentMethod: paymentMethod,
        paymentProofPath: paymentProofPath,
        notes: notes,
      ));
    } on DioException catch (error) {
      return Left(ServerFailure(_message(error, 'Gagal membuat booking')));
    } catch (error) {
      return Left(ServerFailure(error.toString()));
    }
  }

  String _message(DioException error, String fallback) {
    final data = error.response?.data;
    if (data is Map && data['message'] != null) return '${data['message']}';
    return fallback;
  }
}
