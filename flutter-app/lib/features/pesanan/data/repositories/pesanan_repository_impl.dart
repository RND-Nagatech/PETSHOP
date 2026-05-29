import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/pesanan/data/datasources/pesanan_remote_datasource.dart';
import 'package:pawcare/features/pesanan/domain/entities/pesanan.dart';
import 'package:pawcare/features/pesanan/domain/repositories/pesanan_repository.dart';

class PesananRepositoryImpl implements PesananRepository {
  final PesananRemoteDataSource remoteDataSource;

  PesananRepositoryImpl({required this.remoteDataSource});

  @override
  Future<Either<Failure, List<Pesanan>>> getPesanan({String? status}) async {
    try {
      return Right(await remoteDataSource.getPesanan(status: status));
    } on DioException catch (error) {
      final data = error.response?.data;
      final message = data is Map && data['message'] != null
          ? '${data['message']}'
          : 'Gagal memuat pesanan';
      return Left(ServerFailure(message));
    } catch (error) {
      return Left(ServerFailure(error.toString()));
    }
  }

  @override
  Future<Either<Failure, Pesanan>> getPesananDetail(String id) async {
    try {
      return Right(await remoteDataSource.getPesananDetail(id));
    } on DioException catch (error) {
      final data = error.response?.data;
      final message = data is Map && data['message'] != null
          ? '${data['message']}'
          : 'Gagal memuat detail pesanan';
      return Left(ServerFailure(message));
    } catch (error) {
      return Left(ServerFailure(error.toString()));
    }
  }

  @override
  Future<Either<Failure, Pesanan>> uploadPaymentProof({
    required String id,
    required String paymentProofPath,
  }) async {
    try {
      return Right(await remoteDataSource.uploadPaymentProof(
        id: id,
        paymentProofPath: paymentProofPath,
      ));
    } on DioException catch (error) {
      final data = error.response?.data;
      final message = data is Map && data['message'] != null
          ? '${data['message']}'
          : 'Gagal upload bukti pembayaran';
      return Left(ServerFailure(message));
    } catch (error) {
      return Left(ServerFailure(error.toString()));
    }
  }
}
