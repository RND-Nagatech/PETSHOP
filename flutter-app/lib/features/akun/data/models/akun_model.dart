import 'package:pawcare/features/akun/domain/entities/akun.dart';

class AkunDataModel extends AkunData {
  const AkunDataModel({
    required super.user,
    required super.customer,
    required super.pets,
    required super.summary,
    required super.deliveryQuote,
  });

  factory AkunDataModel.fromJson(Map<String, dynamic> json) {
    final petsJson = (json['pets'] as List<dynamic>? ?? const []);
    return AkunDataModel(
      user: AkunUserModel.fromJson(_map(json['user'])),
      customer: json['customer'] == null
          ? null
          : AkunCustomerModel.fromJson(_map(json['customer'])),
      pets: petsJson
          .map((item) => AkunPetModel.fromJson(_map(item)))
          .toList(growable: false),
      summary: AkunSummaryModel.fromJson(_map(json['summary'])),
      deliveryQuote: json['deliveryQuote'] == null
          ? null
          : DeliveryQuoteModel.fromJson(_map(json['deliveryQuote'])),
    );
  }
}

class AkunUserModel extends AkunUser {
  const AkunUserModel({
    required super.id,
    required super.fullName,
    required super.username,
    required super.email,
    required super.phone,
    required super.gender,
  });

  factory AkunUserModel.fromJson(Map<String, dynamic> json) {
    return AkunUserModel(
      id: '${json['id'] ?? ''}',
      fullName: '${json['fullName'] ?? json['name'] ?? ''}',
      username: '${json['username'] ?? ''}',
      email: '${json['email'] ?? ''}',
      phone: '${json['phone'] ?? ''}',
      gender: '${json['gender'] ?? ''}',
    );
  }
}

class AkunCustomerModel extends AkunCustomer {
  const AkunCustomerModel({
    required super.id,
    required super.kodeCustomer,
    required super.namaCustomer,
    required super.phone,
    required super.email,
    required super.address,
    required super.addressLabel,
    required super.distanceKm,
    required super.addressBook,
    required super.status,
  });

  factory AkunCustomerModel.fromJson(Map<String, dynamic> json) {
    return AkunCustomerModel(
      id: '${json['id'] ?? ''}',
      kodeCustomer: '${json['kode_customer'] ?? ''}',
      namaCustomer: '${json['nama_customer'] ?? ''}',
      phone: '${json['no_hp'] ?? ''}',
      email: '${json['email'] ?? ''}',
      address: '${json['alamat'] ?? ''}',
      addressLabel: '${json['address_label'] ?? ''}',
      distanceKm: _toDouble(json['address_distance_km']),
      addressBook: (json['address_book'] as List<dynamic>? ?? const [])
          .map((item) => AkunAddressModel.fromJson(_map(item)))
          .toList(growable: false),
      status: '${json['status'] ?? ''}',
    );
  }
}

class AkunAddressModel extends AkunAddress {
  const AkunAddressModel({
    required super.id,
    required super.label,
    required super.address,
    required super.notes,
    required super.latitude,
    required super.longitude,
    required super.distanceKm,
    required super.isPrimary,
  });

  factory AkunAddressModel.fromJson(Map<String, dynamic> json) {
    return AkunAddressModel(
      id: '${json['id'] ?? ''}',
      label: '${json['label'] ?? 'Rumah'}',
      address: '${json['address'] ?? ''}',
      notes: '${json['notes'] ?? ''}',
      latitude: _toDouble(json['latitude']),
      longitude: _toDouble(json['longitude']),
      distanceKm: _toDouble(json['distance_km']),
      isPrimary: json['is_primary'] == true,
    );
  }
}

class AkunPetModel extends AkunPet {
  const AkunPetModel({
    required super.id,
    required super.kodeHewan,
    required super.namaHewan,
    required super.jenis,
    required super.ras,
    required super.gender,
    required super.tanggalLahir,
    required super.berat,
    required super.warna,
    required super.fotoUrl,
    required super.catatanKhusus,
    required super.status,
    required super.lastGroomingAt,
    required super.lastGroomingService,
  });

  factory AkunPetModel.fromJson(Map<String, dynamic> json) {
    return AkunPetModel(
      id: '${json['id'] ?? ''}',
      kodeHewan: '${json['kode_hewan'] ?? ''}',
      namaHewan: '${json['nama_hewan'] ?? ''}',
      jenis: '${json['jenis'] ?? ''}',
      ras: '${json['ras'] ?? ''}',
      gender: '${json['gender'] ?? ''}',
      tanggalLahir: '${json['tanggal_lahir'] ?? ''}',
      berat: _toDouble(json['berat']),
      warna: '${json['warna'] ?? ''}',
      fotoUrl: '${json['foto_url'] ?? ''}',
      catatanKhusus: '${json['catatan_khusus'] ?? ''}',
      status: '${json['status'] ?? ''}',
      lastGroomingAt: '${json['last_grooming_at'] ?? ''}',
      lastGroomingService: '${json['last_grooming_service'] ?? ''}',
    );
  }
}

class AkunSummaryModel extends AkunSummary {
  const AkunSummaryModel({
    required super.orderCount,
    required super.bookingCount,
    required super.petCount,
  });

  factory AkunSummaryModel.fromJson(Map<String, dynamic> json) {
    return AkunSummaryModel(
      orderCount: _toInt(json['orderCount']),
      bookingCount: _toInt(json['bookingCount']),
      petCount: _toInt(json['petCount']),
    );
  }
}

class DeliveryQuoteModel extends DeliveryQuote {
  const DeliveryQuoteModel({
    required super.enabled,
    required super.distanceKm,
    required super.freeDeliveryRadiusKm,
    required super.chargeableDistanceKm,
    required super.isFree,
    required super.fee,
    required super.currency,
  });

  factory DeliveryQuoteModel.fromJson(Map<String, dynamic> json) {
    return DeliveryQuoteModel(
      enabled: json['enabled'] == true,
      distanceKm: _toDouble(json['distanceKm']) ?? 0,
      freeDeliveryRadiusKm: _toDouble(json['freeDeliveryRadiusKm']) ?? 0,
      chargeableDistanceKm: _toDouble(json['chargeableDistanceKm']) ?? 0,
      isFree: json['isFree'] == true,
      fee: _toInt(json['fee']),
      currency: '${json['currency'] ?? 'IDR'}',
    );
  }
}

Map<String, dynamic> _map(dynamic value) {
  if (value is Map<String, dynamic>) return value;
  if (value is Map) return Map<String, dynamic>.from(value);
  return <String, dynamic>{};
}

int _toInt(dynamic value) {
  if (value is int) return value;
  if (value is num) return value.toInt();
  return int.tryParse('$value') ?? 0;
}

double? _toDouble(dynamic value) {
  if (value == null) return null;
  if (value is num) return value.toDouble();
  return double.tryParse('$value');
}
