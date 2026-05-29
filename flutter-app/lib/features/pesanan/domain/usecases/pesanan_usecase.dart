import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/pesanan/domain/entities/pesanan.dart';
import 'package:pawcare/features/pesanan/domain/repositories/pesanan_repository.dart';

class GetPesananUseCase {
  final PesananRepository repository;

  GetPesananUseCase({required this.repository});

  Future<Either<Failure, List<Pesanan>>> call({String? status}) {
    return repository.getPesanan(status: status);
  }
}

class GetPesananDetailUseCase {
  final PesananRepository repository;

  GetPesananDetailUseCase({required this.repository});

  Future<Either<Failure, Pesanan>> call(String id) {
    return repository.getPesananDetail(id);
  }
}

class UploadPesananPaymentProofUseCase {
  final PesananRepository repository;

  UploadPesananPaymentProofUseCase({required this.repository});

  Future<Either<Failure, Pesanan>> call({
    required String id,
    required String paymentProofPath,
  }) {
    return repository.uploadPaymentProof(
      id: id,
      paymentProofPath: paymentProofPath,
    );
  }
}
