import 'package:equatable/equatable.dart';

class AkunData extends Equatable {
  final AkunUser user;
  final AkunCustomer? customer;
  final List<AkunPet> pets;
  final AkunSummary summary;
  final DeliveryQuote? deliveryQuote;

  const AkunData({
    required this.user,
    required this.customer,
    required this.pets,
    required this.summary,
    required this.deliveryQuote,
  });

  const AkunData.empty()
      : user = const AkunUser.empty(),
        customer = null,
        pets = const [],
        summary = const AkunSummary.empty(),
        deliveryQuote = null;

  @override
  List<Object?> get props => [user, customer, pets, summary, deliveryQuote];
}

class AkunUser extends Equatable {
  final String id;
  final String fullName;
  final String username;
  final String email;
  final String phone;
  final String gender;

  const AkunUser({
    required this.id,
    required this.fullName,
    required this.username,
    required this.email,
    required this.phone,
    required this.gender,
  });

  const AkunUser.empty()
      : id = '',
        fullName = '',
        username = '',
        email = '',
        phone = '',
        gender = '';

  String get displayName => fullName.isNotEmpty ? fullName : username;
  String get initials {
    final source = displayName.trim();
    if (source.isEmpty) return 'PC';
    final parts = source.split(RegExp(r'\s+'));
    if (parts.length == 1) return parts.first.substring(0, 1).toUpperCase();
    return '${parts.first[0]}${parts.last[0]}'.toUpperCase();
  }

  @override
  List<Object?> get props => [id, fullName, username, email, phone, gender];
}

class AkunCustomer extends Equatable {
  final String id;
  final String kodeCustomer;
  final String namaCustomer;
  final String phone;
  final String email;
  final String address;
  final String addressLabel;
  final double? distanceKm;
  final List<AkunAddress> addressBook;
  final String status;

  const AkunCustomer({
    required this.id,
    required this.kodeCustomer,
    required this.namaCustomer,
    required this.phone,
    required this.email,
    required this.address,
    required this.addressLabel,
    required this.distanceKm,
    required this.addressBook,
    required this.status,
  });

  AkunAddress? get primaryAddress {
    if (addressBook.isEmpty) return null;
    for (final item in addressBook) {
      if (item.isPrimary) return item;
    }
    return addressBook.first;
  }

  @override
  List<Object?> get props => [
        id,
        kodeCustomer,
        namaCustomer,
        phone,
        email,
        address,
        addressLabel,
        distanceKm,
        addressBook,
        status,
      ];
}

class AkunAddress extends Equatable {
  final String id;
  final String label;
  final String address;
  final String notes;
  final double? latitude;
  final double? longitude;
  final double? distanceKm;
  final bool isPrimary;

  const AkunAddress({
    required this.id,
    required this.label,
    required this.address,
    required this.notes,
    required this.latitude,
    required this.longitude,
    required this.distanceKm,
    required this.isPrimary,
  });

  @override
  List<Object?> get props => [
        id,
        label,
        address,
        notes,
        latitude,
        longitude,
        distanceKm,
        isPrimary,
      ];
}

class AkunPet extends Equatable {
  final String id;
  final String kodeHewan;
  final String namaHewan;
  final String jenis;
  final String ras;
  final String gender;
  final String tanggalLahir;
  final double? berat;
  final String warna;
  final String fotoUrl;
  final String catatanKhusus;
  final String status;
  final String lastGroomingAt;
  final String lastGroomingService;

  const AkunPet({
    required this.id,
    required this.kodeHewan,
    required this.namaHewan,
    required this.jenis,
    required this.ras,
    required this.gender,
    required this.tanggalLahir,
    required this.berat,
    required this.warna,
    required this.fotoUrl,
    required this.catatanKhusus,
    required this.status,
    required this.lastGroomingAt,
    required this.lastGroomingService,
  });

  @override
  List<Object?> get props => [
        id,
        kodeHewan,
        namaHewan,
        jenis,
        ras,
        gender,
        tanggalLahir,
        berat,
        warna,
        fotoUrl,
        catatanKhusus,
        status,
        lastGroomingAt,
        lastGroomingService,
      ];
}

class AkunSummary extends Equatable {
  final int orderCount;
  final int bookingCount;
  final int petCount;

  const AkunSummary({
    required this.orderCount,
    required this.bookingCount,
    required this.petCount,
  });

  const AkunSummary.empty()
      : orderCount = 0,
        bookingCount = 0,
        petCount = 0;

  @override
  List<Object?> get props => [orderCount, bookingCount, petCount];
}

class DeliveryQuote extends Equatable {
  final bool enabled;
  final double distanceKm;
  final double freeDeliveryRadiusKm;
  final double chargeableDistanceKm;
  final bool isFree;
  final int fee;
  final String currency;

  const DeliveryQuote({
    required this.enabled,
    required this.distanceKm,
    required this.freeDeliveryRadiusKm,
    required this.chargeableDistanceKm,
    required this.isFree,
    required this.fee,
    required this.currency,
  });

  @override
  List<Object?> get props => [
        enabled,
        distanceKm,
        freeDeliveryRadiusKm,
        chargeableDistanceKm,
        isFree,
        fee,
        currency,
      ];
}
