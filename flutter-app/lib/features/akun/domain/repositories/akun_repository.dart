import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/akun/domain/entities/akun.dart';

abstract class AkunRepository {
  Future<Either<Failure, AkunData>> getAkun();
  Future<Either<Failure, AkunData>> updateProfile({
    required String fullName,
    required String email,
    required String phone,
    String? gender,
  });
  Future<Either<Failure, AkunData>> updateAddress({
    required String address,
    String? label,
    double? distanceKm,
  });
  Future<Either<Failure, AkunData>> createAddress(Map<String, dynamic> data);
  Future<Either<Failure, AkunData>> updateAddressItem(
    String addressId,
    Map<String, dynamic> data,
  );
  Future<Either<Failure, AkunData>> setPrimaryAddress(String addressId);
  Future<Either<Failure, AkunData>> deleteAddress(String addressId);
  Future<Either<Failure, AkunData>> createPet(Map<String, dynamic> data);
  Future<Either<Failure, AkunData>> updatePet(
    String petId,
    Map<String, dynamic> data,
  );
  Future<Either<Failure, AkunData>> deletePet(String petId);
  Future<void> logout();
}
