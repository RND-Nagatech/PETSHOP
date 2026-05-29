import 'package:equatable/equatable.dart';

class CheckoutData extends Equatable {
  final CheckoutAddress? address;
  final CheckoutDeliveryQuote? deliveryQuote;
  final List<CheckoutItem> items;
  final int subtotal;
  final int shippingFee;
  final int discount;
  final int total;

  const CheckoutData({
    required this.address,
    required this.deliveryQuote,
    required this.items,
    required this.subtotal,
    required this.shippingFee,
    required this.discount,
    required this.total,
  });

  bool get hasAddress => address != null && address!.address.isNotEmpty;
  bool get hasItems => items.isNotEmpty;

  @override
  List<Object?> get props => [
        address,
        deliveryQuote,
        items,
        subtotal,
        shippingFee,
        discount,
        total,
      ];
}

class CheckoutAddress extends Equatable {
  final String id;
  final String label;
  final String receiverName;
  final String receiverPhone;
  final String address;
  final double? latitude;
  final double? longitude;
  final double distanceKm;
  final bool isPrimary;

  const CheckoutAddress({
    required this.id,
    required this.label,
    required this.receiverName,
    required this.receiverPhone,
    required this.address,
    required this.latitude,
    required this.longitude,
    required this.distanceKm,
    required this.isPrimary,
  });

  @override
  List<Object?> get props => [
        id,
        label,
        receiverName,
        receiverPhone,
        address,
        latitude,
        longitude,
        distanceKm,
        isPrimary,
      ];
}

class CheckoutItem extends Equatable {
  final String productId;
  final String name;
  final String category;
  final String unit;
  final String imagePath;
  final int price;
  final int qty;
  final int subtotal;

  const CheckoutItem({
    required this.productId,
    required this.name,
    required this.category,
    required this.unit,
    required this.imagePath,
    required this.price,
    required this.qty,
    required this.subtotal,
  });

  @override
  List<Object?> get props => [
        productId,
        name,
        category,
        unit,
        imagePath,
        price,
        qty,
        subtotal,
      ];
}

class CheckoutDeliveryQuote extends Equatable {
  final bool enabled;
  final double distanceKm;
  final double freeDeliveryRadiusKm;
  final double chargeableDistanceKm;
  final bool isFree;
  final int fee;
  final String currency;

  const CheckoutDeliveryQuote({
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

class CheckoutOrder extends Equatable {
  final String id;
  final String invoiceNo;
  final String date;
  final String paymentMethod;
  final int shippingFee;
  final int total;

  const CheckoutOrder({
    required this.id,
    required this.invoiceNo,
    required this.date,
    required this.paymentMethod,
    required this.shippingFee,
    required this.total,
  });

  @override
  List<Object?> get props => [
        id,
        invoiceNo,
        date,
        paymentMethod,
        shippingFee,
        total,
      ];
}
