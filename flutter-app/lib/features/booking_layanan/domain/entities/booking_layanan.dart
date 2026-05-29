import 'package:equatable/equatable.dart';

class BookingLayananData extends Equatable {
  final List<BookingPet> pets;
  final List<BookingAddress> addresses;
  final List<BookingServiceItem> services;
  final BookingDeliveryQuote? deliveryQuote;

  const BookingLayananData({
    required this.pets,
    required this.addresses,
    required this.services,
    required this.deliveryQuote,
  });

  const BookingLayananData.empty()
      : pets = const [],
        addresses = const [],
        services = const [],
        deliveryQuote = null;

  BookingAddress? get primaryAddress {
    if (addresses.isEmpty) return null;
    for (final address in addresses) {
      if (address.isPrimary) return address;
    }
    return addresses.first;
  }

  @override
  List<Object?> get props => [pets, addresses, services, deliveryQuote];
}

class BookingPet extends Equatable {
  final String id;
  final String name;
  final String species;
  final String breed;
  final double? weightKg;
  final String imagePath;
  final bool isPrimary;

  const BookingPet({
    required this.id,
    required this.name,
    required this.species,
    required this.breed,
    required this.weightKg,
    required this.imagePath,
    required this.isPrimary,
  });

  String get subtitle {
    final parts = [
      if (breed.isNotEmpty) breed,
      if (weightKg != null)
        '${weightKg!.toStringAsFixed(weightKg! % 1 == 0 ? 0 : 1)} kg',
    ];
    return parts.join(' • ');
  }

  @override
  List<Object?> get props =>
      [id, name, species, breed, weightKg, imagePath, isPrimary];
}

class BookingAddress extends Equatable {
  final String id;
  final String label;
  final String address;
  final double? distanceKm;
  final bool isPrimary;

  const BookingAddress({
    required this.id,
    required this.label,
    required this.address,
    required this.distanceKm,
    required this.isPrimary,
  });

  @override
  List<Object?> get props => [id, label, address, distanceKm, isPrimary];
}

class BookingServiceItem extends Equatable {
  final String id;
  final String name;
  final String category;
  final String petType;
  final String pricingType;
  final List<BookingServicePriceRule> prices;
  final int startingPrice;
  final int durationMinutes;
  final String imagePath;

  const BookingServiceItem({
    required this.id,
    required this.name,
    required this.category,
    required this.petType,
    required this.pricingType,
    required this.prices,
    required this.startingPrice,
    required this.durationMinutes,
    required this.imagePath,
  });

  bool get requiresCoatType => pricingType == 'by_coat' && prices.length > 1;

  @override
  List<Object?> get props => [
        id,
        name,
        category,
        petType,
        pricingType,
        prices,
        startingPrice,
        durationMinutes,
        imagePath,
      ];
}

class BookingServicePriceRule extends Equatable {
  final int index;
  final String label;
  final String condition;
  final int price;
  final int? durationMinutes;

  const BookingServicePriceRule({
    required this.index,
    required this.label,
    required this.condition,
    required this.price,
    required this.durationMinutes,
  });

  @override
  List<Object?> get props => [index, label, condition, price, durationMinutes];
}

class BookingDeliveryQuote extends Equatable {
  final bool enabled;
  final double distanceKm;
  final double freeDeliveryRadiusKm;
  final bool isFree;
  final int fee;

  const BookingDeliveryQuote({
    required this.enabled,
    required this.distanceKm,
    required this.freeDeliveryRadiusKm,
    required this.isFree,
    required this.fee,
  });

  @override
  List<Object?> get props =>
      [enabled, distanceKm, freeDeliveryRadiusKm, isFree, fee];
}

class BookingLayananResult extends Equatable {
  final String id;
  final String petName;
  final String service;
  final String bookingAt;
  final String deliveryMode;
  final String paymentMethod;
  final int total;
  final int pickupFee;

  const BookingLayananResult({
    required this.id,
    required this.petName,
    required this.service,
    required this.bookingAt,
    required this.deliveryMode,
    required this.paymentMethod,
    required this.total,
    required this.pickupFee,
  });

  @override
  List<Object?> get props => [
        id,
        petName,
        service,
        bookingAt,
        deliveryMode,
        paymentMethod,
        total,
        pickupFee
      ];
}
