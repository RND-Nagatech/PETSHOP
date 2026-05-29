part of 'akun_bloc.dart';

sealed class AkunEvent extends Equatable {
  const AkunEvent();

  @override
  List<Object?> get props => [];
}

class AkunRequested extends AkunEvent {
  const AkunRequested();
}

class AkunProfileUpdated extends AkunEvent {
  final String fullName;
  final String email;
  final String phone;
  final String? gender;

  const AkunProfileUpdated({
    required this.fullName,
    required this.email,
    required this.phone,
    this.gender,
  });

  @override
  List<Object?> get props => [fullName, email, phone, gender];
}

class AkunAddressUpdated extends AkunEvent {
  final String address;
  final String? label;
  final double? distanceKm;

  const AkunAddressUpdated({
    required this.address,
    this.label,
    this.distanceKm,
  });

  @override
  List<Object?> get props => [address, label, distanceKm];
}

class AkunAddressCreated extends AkunEvent {
  final Map<String, dynamic> data;
  const AkunAddressCreated(this.data);

  @override
  List<Object?> get props => [data];
}

class AkunAddressItemUpdated extends AkunEvent {
  final String addressId;
  final Map<String, dynamic> data;
  const AkunAddressItemUpdated({required this.addressId, required this.data});

  @override
  List<Object?> get props => [addressId, data];
}

class AkunAddressPrimarySet extends AkunEvent {
  final String addressId;
  const AkunAddressPrimarySet(this.addressId);

  @override
  List<Object?> get props => [addressId];
}

class AkunAddressDeleted extends AkunEvent {
  final String addressId;
  const AkunAddressDeleted(this.addressId);

  @override
  List<Object?> get props => [addressId];
}

class AkunPetCreated extends AkunEvent {
  final Map<String, dynamic> data;
  const AkunPetCreated(this.data);

  @override
  List<Object?> get props => [data];
}

class AkunPetUpdated extends AkunEvent {
  final String petId;
  final Map<String, dynamic> data;
  const AkunPetUpdated({required this.petId, required this.data});

  @override
  List<Object?> get props => [petId, data];
}

class AkunPetDeleted extends AkunEvent {
  final String petId;
  const AkunPetDeleted(this.petId);

  @override
  List<Object?> get props => [petId];
}

class AkunLoggedOut extends AkunEvent {
  const AkunLoggedOut();
}
