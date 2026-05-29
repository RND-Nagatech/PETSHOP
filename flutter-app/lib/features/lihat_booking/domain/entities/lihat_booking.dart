import 'package:equatable/equatable.dart';

class LihatBooking extends Equatable {
  final String id;
  final String petName;
  final String petType;
  final String service;
  final String bookingAt;
  final String estimatedEndAt;
  final String status;
  final String deliveryMode;
  final String deliveryStatus;
  final String paymentMethod;
  final String paymentStatus;
  final String paymentProofPath;
  final String paymentProofUploadedAt;
  final String pickupAddress;
  final int price;
  final int pickupFee;
  final List<LihatBookingService> services;

  const LihatBooking({
    required this.id,
    required this.petName,
    required this.petType,
    required this.service,
    required this.bookingAt,
    required this.estimatedEndAt,
    required this.status,
    required this.deliveryMode,
    required this.deliveryStatus,
    required this.paymentMethod,
    required this.paymentStatus,
    required this.paymentProofPath,
    required this.paymentProofUploadedAt,
    required this.pickupAddress,
    required this.price,
    required this.pickupFee,
    required this.services,
  });

  int get total => price + pickupFee;
  bool get isPickup => deliveryMode == 'pickup';
  bool get isUnpaid => paymentStatus.toLowerCase() == 'belum lunas';
  bool get isQris => paymentMethod.toLowerCase() == 'qris';
  bool get canUploadPayment =>
      isQris && isUnpaid && status != 'Selesai' && status != 'Dibatalkan';

  @override
  List<Object?> get props => [
        id,
        petName,
        petType,
        service,
        bookingAt,
        estimatedEndAt,
        status,
        deliveryMode,
        deliveryStatus,
        paymentMethod,
        paymentStatus,
        paymentProofPath,
        paymentProofUploadedAt,
        pickupAddress,
        price,
        pickupFee,
        services,
      ];
}

class LihatBookingService extends Equatable {
  final String name;
  final int finalPrice;
  final int durationMinutes;
  final String coatType;

  const LihatBookingService({
    required this.name,
    required this.finalPrice,
    required this.durationMinutes,
    required this.coatType,
  });

  @override
  List<Object?> get props => [name, finalPrice, durationMinutes, coatType];
}
