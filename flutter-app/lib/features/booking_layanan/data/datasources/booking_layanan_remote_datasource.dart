import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:pawcare/core/constants/api_endpoints.dart';
import 'package:pawcare/core/network/dio_client.dart';
import 'package:pawcare/features/booking_layanan/data/models/booking_layanan_model.dart';

abstract class BookingLayananRemoteDataSource {
  Future<BookingLayananModel> getBookingOptions();
  Future<BookingLayananResultModel> createBooking({
    required String petId,
    required List<String> serviceIds,
    required Map<String, int> selectedPriceRuleIndexes,
    required DateTime bookingAt,
    required String deliveryMode,
    required String paymentMethod,
    String? paymentProofPath,
    String? addressId,
    String? notes,
  });
}

class BookingLayananRemoteDataSourceImpl
    implements BookingLayananRemoteDataSource {
  final DioClient dioClient;

  BookingLayananRemoteDataSourceImpl({required this.dioClient});

  @override
  Future<BookingLayananModel> getBookingOptions() async {
    final response = await dioClient.get(ApiEndpoints.mobileBookingOptions);
    return BookingLayananModel.fromJson(_data(response.data));
  }

  @override
  Future<BookingLayananResultModel> createBooking({
    required String petId,
    required List<String> serviceIds,
    required Map<String, int> selectedPriceRuleIndexes,
    required DateTime bookingAt,
    required String deliveryMode,
    required String paymentMethod,
    String? paymentProofPath,
    String? addressId,
    String? notes,
  }) async {
    final services = serviceIds
        .map((id) => {
              'serviceId': id,
              if (selectedPriceRuleIndexes[id] != null)
                'selectedPriceRuleIndex': selectedPriceRuleIndexes[id],
            })
        .toList();
    final proofPath = paymentProofPath ?? '';
    final data = proofPath.isEmpty
        ? {
            'petId': petId,
            'services': services,
            'bookingAt': bookingAt.toIso8601String(),
            'deliveryMode': deliveryMode,
            if (addressId != null && addressId.isNotEmpty)
              'addressId': addressId,
            'paymentMethod': paymentMethod,
            if (notes != null && notes.trim().isNotEmpty) 'notes': notes.trim(),
          }
        : FormData.fromMap({
            'petId': petId,
            'services': jsonEncode(services),
            'bookingAt': bookingAt.toIso8601String(),
            'deliveryMode': deliveryMode,
            if (addressId != null && addressId.isNotEmpty)
              'addressId': addressId,
            'paymentMethod': paymentMethod,
            if (notes != null && notes.trim().isNotEmpty) 'notes': notes.trim(),
            'paymentProof': await MultipartFile.fromFile(
              proofPath,
              filename: proofPath.split('/').last,
            ),
          });
    final response = await dioClient.post(
      ApiEndpoints.mobileBookings,
      data: data,
      options: proofPath.isEmpty
          ? null
          : Options(contentType: 'multipart/form-data'),
    );
    return BookingLayananResultModel.fromJson(_data(response.data));
  }

  Map<String, dynamic> _data(dynamic response) {
    if (response is Map && response['data'] is Map) {
      return Map<String, dynamic>.from(response['data'] as Map);
    }
    if (response is Map) return Map<String, dynamic>.from(response);
    return <String, dynamic>{};
  }
}
