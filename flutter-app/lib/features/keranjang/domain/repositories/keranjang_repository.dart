import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/keranjang/domain/entities/keranjang.dart';

abstract class KeranjangRepository {
  Future<Either<Failure, Keranjang>> getKeranjang();
  Future<Either<Failure, Keranjang>> addItem(String productId, {int qty = 1});
  Future<Either<Failure, Keranjang>> updateItem(
    String productId, {
    int? qty,
    bool? selected,
  });
  Future<Either<Failure, Keranjang>> removeItem(String productId);
  Future<Either<Failure, Keranjang>> clear();
}
