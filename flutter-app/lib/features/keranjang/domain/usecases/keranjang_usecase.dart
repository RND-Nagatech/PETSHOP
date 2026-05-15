import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/keranjang/domain/entities/keranjang.dart';
import 'package:pawcare/features/keranjang/domain/repositories/keranjang_repository.dart';

class GetKeranjangUseCase {
  final KeranjangRepository repository;

  GetKeranjangUseCase({required this.repository});

  Future<Either<Failure, Keranjang>> call() => repository.getKeranjang();
}

class AddKeranjangItemUseCase {
  final KeranjangRepository repository;

  AddKeranjangItemUseCase({required this.repository});

  Future<Either<Failure, Keranjang>> call(String productId, {int qty = 1}) {
    return repository.addItem(productId, qty: qty);
  }
}

class UpdateKeranjangItemUseCase {
  final KeranjangRepository repository;

  UpdateKeranjangItemUseCase({required this.repository});

  Future<Either<Failure, Keranjang>> call(
    String productId, {
    int? qty,
    bool? selected,
  }) {
    return repository.updateItem(productId, qty: qty, selected: selected);
  }
}

class RemoveKeranjangItemUseCase {
  final KeranjangRepository repository;

  RemoveKeranjangItemUseCase({required this.repository});

  Future<Either<Failure, Keranjang>> call(String productId) {
    return repository.removeItem(productId);
  }
}

class ClearKeranjangUseCase {
  final KeranjangRepository repository;

  ClearKeranjangUseCase({required this.repository});

  Future<Either<Failure, Keranjang>> call() => repository.clear();
}
