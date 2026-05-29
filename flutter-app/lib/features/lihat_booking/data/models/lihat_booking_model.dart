import 'package:pawcare/features/lihat_booking/domain/entities/lihat_booking.dart';

class LihatBookingModel extends LihatBooking {
  const LihatBookingModel({
    required super.id,
    required super.petName,
    required super.petType,
    required super.service,
    required super.bookingAt,
    required super.estimatedEndAt,
    required super.status,
    required super.deliveryMode,
    required super.deliveryStatus,
    required super.paymentMethod,
    required super.paymentStatus,
    required super.paymentProofPath,
    required super.paymentProofUploadedAt,
    required super.pickupAddress,
    required super.price,
    required super.pickupFee,
    required super.services,
  });

  factory LihatBookingModel.fromJson(Map<String, dynamic> json) {
    return LihatBookingModel(
      id: '${json['id'] ?? json['_id'] ?? ''}',
      petName: '${json['petName'] ?? '-'}',
      petType: '${json['petType'] ?? ''}',
      service: '${json['service'] ?? '-'}',
      bookingAt: '${json['bookingAt'] ?? ''}',
      estimatedEndAt: '${json['estimatedEndAt'] ?? ''}',
      status: '${json['status'] ?? 'Menunggu'}',
      deliveryMode: '${json['deliveryMode'] ?? 'self'}',
      deliveryStatus: '${json['deliveryStatus'] ?? 'Tidak Ada'}',
      paymentMethod:
          '${json['mobilePaymentMethod'] ?? json['paymentMethod'] ?? 'qris'}',
      paymentStatus: '${json['paymentStatus'] ?? 'Belum Lunas'}',
      paymentProofPath: '${json['mobilePaymentProofPath'] ?? ''}',
      paymentProofUploadedAt: '${json['mobilePaymentProofUploadedAt'] ?? ''}',
      pickupAddress: '${json['pickupAddress'] ?? ''}',
      price: _int(json['price']),
      pickupFee: _int(json['pickupFee']),
      services: _services(json['services']),
    );
  }

  static List<LihatBookingService> _services(dynamic value) {
    if (value is! List) return const [];
    return value
        .whereType<Map>()
        .map((item) => LihatBookingService(
              name: '${item['name'] ?? item['service'] ?? '-'}',
              finalPrice: _int(item['finalPrice'] ?? item['price']),
              durationMinutes: _int(item['durationMinutes']),
              coatType:
                  '${item['selectedPriceRuleLabel'] ?? item['coatType'] ?? ''}',
            ))
        .toList(growable: false);
  }

  static int _int(dynamic value) {
    if (value is int) return value;
    if (value is num) return value.toInt();
    return int.tryParse('$value') ?? 0;
  }
}
