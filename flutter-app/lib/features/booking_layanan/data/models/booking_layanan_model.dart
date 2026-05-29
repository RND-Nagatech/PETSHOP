import 'package:pawcare/features/booking_layanan/domain/entities/booking_layanan.dart';

class BookingLayananModel extends BookingLayananData {
  const BookingLayananModel({
    required super.pets,
    required super.addresses,
    required super.services,
    required super.deliveryQuote,
  });

  factory BookingLayananModel.fromJson(Map<String, dynamic> json) {
    return BookingLayananModel(
      pets: _list(json['pets'])
          .map(BookingPetModel.fromJson)
          .toList(growable: false),
      addresses: _list(json['addresses'])
          .map(BookingAddressModel.fromJson)
          .toList(growable: false),
      services: _list(json['services'])
          .map(BookingServiceItemModel.fromJson)
          .toList(growable: false),
      deliveryQuote: json['deliveryQuote'] == null
          ? null
          : BookingDeliveryQuoteModel.fromJson(_map(json['deliveryQuote'])),
    );
  }
}

class BookingPetModel extends BookingPet {
  const BookingPetModel({
    required super.id,
    required super.name,
    required super.species,
    required super.breed,
    required super.weightKg,
    required super.imagePath,
    required super.isPrimary,
  });

  factory BookingPetModel.fromJson(Map<String, dynamic> json) {
    return BookingPetModel(
      id: '${json['id'] ?? ''}',
      name: '${json['nama_hewan'] ?? json['name'] ?? ''}',
      species: '${json['jenis'] ?? ''}',
      breed: '${json['ras'] ?? ''}',
      weightKg: _double(json['berat'] ?? json['weightKg']),
      imagePath: '${json['foto_url'] ?? json['imagePath'] ?? ''}',
      isPrimary: json['is_primary'] == true,
    );
  }
}

class BookingAddressModel extends BookingAddress {
  const BookingAddressModel({
    required super.id,
    required super.label,
    required super.address,
    required super.distanceKm,
    required super.isPrimary,
  });

  factory BookingAddressModel.fromJson(Map<String, dynamic> json) {
    return BookingAddressModel(
      id: '${json['id'] ?? ''}',
      label: '${json['label'] ?? 'Rumah'}',
      address: '${json['address'] ?? ''}',
      distanceKm: _double(json['distance_km'] ?? json['distanceKm']),
      isPrimary: json['is_primary'] == true,
    );
  }
}

class BookingServiceItemModel extends BookingServiceItem {
  const BookingServiceItemModel({
    required super.id,
    required super.name,
    required super.category,
    required super.petType,
    required super.pricingType,
    required super.prices,
    required super.startingPrice,
    required super.durationMinutes,
    required super.imagePath,
  });

  factory BookingServiceItemModel.fromJson(Map<String, dynamic> json) {
    return BookingServiceItemModel(
      id: '${json['id'] ?? ''}',
      name: '${json['nama_layanan'] ?? json['name'] ?? ''}',
      category: '${json['kategori'] ?? json['category'] ?? ''}',
      petType: '${json['petType'] ?? ''}',
      pricingType: '${json['pricingType'] ?? 'fixed'}',
      prices: _list(json['prices'])
          .map(BookingServicePriceRuleModel.fromJson)
          .toList(growable: false),
      startingPrice: _int(json['harga_mulai'] ?? json['startingPrice']),
      durationMinutes: _int(json['durasi_menit'] ?? json['durationMinutes']),
      imagePath: '${json['image_path'] ?? json['foto_layanan'] ?? ''}',
    );
  }
}

class BookingServicePriceRuleModel extends BookingServicePriceRule {
  const BookingServicePriceRuleModel({
    required super.index,
    required super.label,
    required super.condition,
    required super.price,
    required super.durationMinutes,
  });

  factory BookingServicePriceRuleModel.fromJson(Map<String, dynamic> json) {
    return BookingServicePriceRuleModel(
      index: _int(json['index']),
      label: '${json['label'] ?? ''}',
      condition: '${json['condition'] ?? ''}',
      price: _int(json['price']),
      durationMinutes: json['durationMinutes'] == null
          ? null
          : _int(json['durationMinutes']),
    );
  }
}

class BookingDeliveryQuoteModel extends BookingDeliveryQuote {
  const BookingDeliveryQuoteModel({
    required super.enabled,
    required super.distanceKm,
    required super.freeDeliveryRadiusKm,
    required super.isFree,
    required super.fee,
  });

  factory BookingDeliveryQuoteModel.fromJson(Map<String, dynamic> json) {
    return BookingDeliveryQuoteModel(
      enabled: json['enabled'] == true,
      distanceKm: _double(json['distanceKm']) ?? 0,
      freeDeliveryRadiusKm: _double(json['freeDeliveryRadiusKm']) ?? 0,
      isFree: json['isFree'] == true,
      fee: _int(json['fee']),
    );
  }
}

class BookingLayananResultModel extends BookingLayananResult {
  const BookingLayananResultModel({
    required super.id,
    required super.petName,
    required super.service,
    required super.bookingAt,
    required super.deliveryMode,
    required super.paymentMethod,
    required super.total,
    required super.pickupFee,
  });

  factory BookingLayananResultModel.fromJson(Map<String, dynamic> json) {
    final booking = _map(json['booking'] ?? json);
    return BookingLayananResultModel(
      id: '${booking['id'] ?? booking['_id'] ?? ''}',
      petName: '${booking['petName'] ?? ''}',
      service: '${booking['service'] ?? ''}',
      bookingAt: '${booking['bookingAt'] ?? DateTime.now().toIso8601String()}',
      deliveryMode: '${booking['deliveryMode'] ?? 'self'}',
      paymentMethod:
          '${booking['paymentMethod'] ?? booking['mobilePaymentMethod'] ?? 'cod'}',
      total: _int(booking['price']) + _int(booking['pickupFee']),
      pickupFee: _int(booking['pickupFee']),
    );
  }
}

Map<String, dynamic> _map(dynamic value) {
  if (value is Map<String, dynamic>) return value;
  if (value is Map) return Map<String, dynamic>.from(value);
  return <String, dynamic>{};
}

List<Map<String, dynamic>> _list(dynamic value) {
  if (value is! List) return const [];
  return value
      .whereType<Map>()
      .map((item) => Map<String, dynamic>.from(item))
      .toList(growable: false);
}

int _int(dynamic value) {
  if (value is int) return value;
  if (value is num) return value.toInt();
  return int.tryParse('$value') ?? 0;
}

double? _double(dynamic value) {
  if (value == null) return null;
  if (value is num) return value.toDouble();
  return double.tryParse('$value');
}
