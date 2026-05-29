import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/pesanan/domain/entities/pesanan.dart';

abstract class PesananRepository {
  Future<Either<Failure, List<Pesanan>>> getPesanan({String? status});
  Future<Either<Failure, Pesanan>> getPesananDetail(String id);
  Future<Either<Failure, Pesanan>> uploadPaymentProof({
    required String id,
    required String paymentProofPath,
  });
}
