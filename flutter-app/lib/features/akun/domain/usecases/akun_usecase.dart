import 'package:dartz/dartz.dart';
import 'package:pawcare/core/error/failures.dart';
import 'package:pawcare/features/akun/domain/entities/akun.dart';
import 'package:pawcare/features/akun/domain/repositories/akun_repository.dart';

class GetAkunUseCase {
  final AkunRepository repository;
  GetAkunUseCase({required this.repository});
  Future<Either<Failure, AkunData>> call() => repository.getAkun();
}

class UpdateAkunProfileUseCase {
  final AkunRepository repository;
  UpdateAkunProfileUseCase({required this.repository});
  Future<Either<Failure, AkunData>> call({
    required String fullName,
    required String email,
    required String phone,
    String? gender,
  }) {
    return repository.updateProfile(
      fullName: fullName,
      email: email,
      phone: phone,
      gender: gender,
    );
  }
}

class UpdateAkunAddressUseCase {
  final AkunRepository repository;
  UpdateAkunAddressUseCase({required this.repository});
  Future<Either<Failure, AkunData>> call({
    required String address,
    String? label,
    double? distanceKm,
  }) {
    return repository.updateAddress(
      address: address,
      label: label,
      distanceKm: distanceKm,
    );
  }
}

class CreateAkunAddressUseCase {
  final AkunRepository repository;
  CreateAkunAddressUseCase({required this.repository});
  Future<Either<Failure, AkunData>> call(Map<String, dynamic> data) {
    return repository.createAddress(data);
  }
}

class UpdateAkunAddressItemUseCase {
  final AkunRepository repository;
  UpdateAkunAddressItemUseCase({required this.repository});
  Future<Either<Failure, AkunData>> call(
    String addressId,
    Map<String, dynamic> data,
  ) {
    return repository.updateAddressItem(addressId, data);
  }
}

class SetPrimaryAkunAddressUseCase {
  final AkunRepository repository;
  SetPrimaryAkunAddressUseCase({required this.repository});
  Future<Either<Failure, AkunData>> call(String addressId) {
    return repository.setPrimaryAddress(addressId);
  }
}

class DeleteAkunAddressUseCase {
  final AkunRepository repository;
  DeleteAkunAddressUseCase({required this.repository});
  Future<Either<Failure, AkunData>> call(String addressId) {
    return repository.deleteAddress(addressId);
  }
}

class CreateAkunPetUseCase {
  final AkunRepository repository;
  CreateAkunPetUseCase({required this.repository});
  Future<Either<Failure, AkunData>> call(Map<String, dynamic> data) {
    return repository.createPet(data);
  }
}

class UpdateAkunPetUseCase {
  final AkunRepository repository;
  UpdateAkunPetUseCase({required this.repository});
  Future<Either<Failure, AkunData>> call(
    String petId,
    Map<String, dynamic> data,
  ) {
    return repository.updatePet(petId, data);
  }
}

class DeleteAkunPetUseCase {
  final AkunRepository repository;
  DeleteAkunPetUseCase({required this.repository});
  Future<Either<Failure, AkunData>> call(String petId) {
    return repository.deletePet(petId);
  }
}

class LogoutAkunUseCase {
  final AkunRepository repository;
  LogoutAkunUseCase({required this.repository});
  Future<void> call() => repository.logout();
}
