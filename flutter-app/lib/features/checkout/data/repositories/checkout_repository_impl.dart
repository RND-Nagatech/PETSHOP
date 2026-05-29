import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/checkout/domain/entities/checkout.dart';
import 'package:pawcare/features/checkout/domain/repositories/checkout_repository.dart';

import 'package:pawcare/features/checkout/data/datasources/checkout_remote_datasource.dart';

class CheckoutRepositoryImpl implements CheckoutRepository {
  final CheckoutRemoteDataSource remoteDataSource;

  CheckoutRepositoryImpl({required this.remoteDataSource});

  @override
  Future<Either<Failure, CheckoutData>> getCheckout() async {
    try {
      return Right(await remoteDataSource.getCheckout());
    } on DioException catch (error) {
      return Left(ServerFailure(_message(error, 'Gagal memuat checkout')));
    } catch (error) {
      return Left(ServerFailure(error.toString()));
    }
  }

  @override
  Future<Either<Failure, CheckoutOrder>> submitCheckout({
    required String paymentMethod,
    String? paymentProofPath,
  }) async {
    try {
      return Right(
        await remoteDataSource.submitCheckout(
          paymentMethod: paymentMethod,
          paymentProofPath: paymentProofPath,
        ),
      );
    } on DioException catch (error) {
      return Left(ServerFailure(_message(error, 'Gagal membuat pesanan')));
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
