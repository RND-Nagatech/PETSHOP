import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/core/services/storage_service.dart';
import 'package:pawcare/features/akun/data/datasources/akun_remote_datasource.dart';
import 'package:pawcare/features/akun/domain/entities/akun.dart';
import 'package:pawcare/features/akun/domain/repositories/akun_repository.dart';

class AkunRepositoryImpl implements AkunRepository {
  final AkunRemoteDataSource remoteDataSource;
  final StorageService storageService;

  AkunRepositoryImpl({
    required this.remoteDataSource,
    required this.storageService,
  });

  @override
  Future<Either<Failure, AkunData>> getAkun() {
    return _guard(remoteDataSource.getAkun);
  }

  @override
  Future<Either<Failure, AkunData>> updateProfile({
    required String fullName,
    required String email,
    required String phone,
    String? gender,
  }) {
    return _guard(
      () => remoteDataSource.updateProfile({
        'fullName': fullName,
        'email': email,
        'phone': phone,
        if (gender != null && gender.isNotEmpty) 'gender': gender,
      }),
    );
  }

  @override
  Future<Either<Failure, AkunData>> updateAddress({
    required String address,
    String? label,
    double? distanceKm,
  }) {
    return _guard(
      () => remoteDataSource.updateAddress({
        'address': address,
        if (label != null) 'label': label,
        if (distanceKm != null) 'distanceKm': distanceKm,
      }),
    );
  }

  @override
  Future<Either<Failure, AkunData>> createAddress(Map<String, dynamic> data) {
    return _guard(() => remoteDataSource.createAddress(data));
  }

  @override
  Future<Either<Failure, AkunData>> updateAddressItem(
    String addressId,
    Map<String, dynamic> data,
  ) {
    return _guard(() => remoteDataSource.updateAddressItem(addressId, data));
  }

  @override
  Future<Either<Failure, AkunData>> setPrimaryAddress(String addressId) {
    return _guard(() => remoteDataSource.setPrimaryAddress(addressId));
  }

  @override
  Future<Either<Failure, AkunData>> deleteAddress(String addressId) {
    return _guard(() => remoteDataSource.deleteAddress(addressId));
  }

  @override
  Future<Either<Failure, AkunData>> createPet(Map<String, dynamic> data) {
    return _guard(() => remoteDataSource.createPet(data));
  }

  @override
  Future<Either<Failure, AkunData>> updatePet(
    String petId,
    Map<String, dynamic> data,
  ) {
    return _guard(() => remoteDataSource.updatePet(petId, data));
  }

  @override
  Future<Either<Failure, AkunData>> deletePet(String petId) {
    return _guard(() => remoteDataSource.deletePet(petId));
  }

  @override
  Future<void> logout() => storageService.clearAll();

  Future<Either<Failure, AkunData>> _guard(
    Future<AkunData> Function() action,
  ) async {
    try {
      return Right(await action());
    } catch (error) {
      return Left(
          ServerFailure(error.toString().replaceFirst('Exception: ', '')));
    }
  }
}
