import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/keranjang/domain/entities/keranjang.dart';
import 'package:pawcare/features/keranjang/domain/repositories/keranjang_repository.dart';
import 'package:pawcare/features/keranjang/data/datasources/keranjang_remote_datasource.dart';

class KeranjangRepositoryImpl implements KeranjangRepository {
  final KeranjangRemoteDataSource remoteDataSource;

  KeranjangRepositoryImpl({required this.remoteDataSource});

  @override
  Future<Either<Failure, Keranjang>> getKeranjang() async {
    try {
      return Right(await remoteDataSource.getKeranjang());
    } catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, Keranjang>> addItem(
    String productId, {
    int qty = 1,
  }) async {
    try {
      return Right(await remoteDataSource.addItem(productId, qty: qty));
    } catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, Keranjang>> updateItem(
    String productId, {
    int? qty,
    bool? selected,
  }) async {
    try {
      return Right(
        await remoteDataSource.updateItem(
          productId,
          qty: qty,
          selected: selected,
        ),
      );
    } catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, Keranjang>> removeItem(String productId) async {
    try {
      return Right(await remoteDataSource.removeItem(productId));
    } catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, Keranjang>> clear() async {
    try {
      return Right(await remoteDataSource.clear());
    } catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }
}
