import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/lihat_booking/data/datasources/lihat_booking_remote_datasource.dart';
import 'package:pawcare/features/lihat_booking/domain/entities/lihat_booking.dart';
import 'package:pawcare/features/lihat_booking/domain/repositories/lihat_booking_repository.dart';

class LihatBookingRepositoryImpl implements LihatBookingRepository {
  final LihatBookingRemoteDataSource remoteDataSource;

  LihatBookingRepositoryImpl({required this.remoteDataSource});

  @override
  Future<Either<Failure, List<LihatBooking>>> getBookings({
    String? status,
  }) async {
    try {
      return Right(await remoteDataSource.getBookings(status: status));
    } on DioException catch (error) {
      return Left(ServerFailure(_message(error, 'Gagal memuat booking')));
    } catch (error) {
      return Left(ServerFailure(error.toString()));
    }
  }

  @override
  Future<Either<Failure, LihatBooking>> getBookingDetail(String id) async {
    try {
      return Right(await remoteDataSource.getBookingDetail(id));
    } on DioException catch (error) {
      return Left(
          ServerFailure(_message(error, 'Gagal memuat detail booking')));
    } catch (error) {
      return Left(ServerFailure(error.toString()));
    }
  }

  @override
  Future<Either<Failure, LihatBooking>> uploadPaymentProof({
    required String id,
    required String paymentProofPath,
  }) async {
    try {
      return Right(await remoteDataSource.uploadPaymentProof(
        id: id,
        paymentProofPath: paymentProofPath,
      ));
    } on DioException catch (error) {
      return Left(
          ServerFailure(_message(error, 'Gagal upload bukti pembayaran')));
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
