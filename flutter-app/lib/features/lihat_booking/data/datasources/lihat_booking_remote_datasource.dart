import 'package:dio/dio.dart';
import 'package:pawcare/core/constants/api_endpoints.dart';
import 'package:pawcare/core/network/dio_client.dart';
import 'package:pawcare/features/lihat_booking/data/models/lihat_booking_model.dart';

abstract class LihatBookingRemoteDataSource {
  Future<List<LihatBookingModel>> getBookings({String? status});
  Future<LihatBookingModel> getBookingDetail(String id);
  Future<LihatBookingModel> uploadPaymentProof({
    required String id,
    required String paymentProofPath,
  });
}

class LihatBookingRemoteDataSourceImpl implements LihatBookingRemoteDataSource {
  final DioClient dioClient;

  LihatBookingRemoteDataSourceImpl({required this.dioClient});

  @override
  Future<List<LihatBookingModel>> getBookings({String? status}) async {
    final response = await dioClient.get(ApiEndpoints.mobileBookings);
    final data = _data(response.data);
    final list = data is List ? data : const [];
    final bookings = list
        .whereType<Map>()
        .map((item) =>
            LihatBookingModel.fromJson(Map<String, dynamic>.from(item)))
        .toList(growable: false);
    if (status == null || status == 'all') return bookings;
    return bookings
        .where(
            (booking) => booking.status.toLowerCase() == status.toLowerCase())
        .toList(growable: false);
  }

  @override
  Future<LihatBookingModel> getBookingDetail(String id) async {
    final response = await dioClient.get(ApiEndpoints.mobileBookingDetail(id));
    return LihatBookingModel.fromJson(_map(_data(response.data)));
  }

  @override
  Future<LihatBookingModel> uploadPaymentProof({
    required String id,
    required String paymentProofPath,
  }) async {
    final formData = FormData.fromMap({
      'paymentProof': await MultipartFile.fromFile(
        paymentProofPath,
        filename: paymentProofPath.split('/').last,
      ),
    });
    final response = await dioClient.post(
      ApiEndpoints.mobileBookingPaymentProof(id),
      data: formData,
      options: Options(contentType: 'multipart/form-data'),
    );
    return LihatBookingModel.fromJson(_map(_data(response.data)));
  }

  dynamic _data(dynamic response) {
    if (response is Map && response['data'] != null) return response['data'];
    return response;
  }

  Map<String, dynamic> _map(dynamic value) {
    if (value is Map<String, dynamic>) return value;
    if (value is Map) return Map<String, dynamic>.from(value);
    return <String, dynamic>{};
  }
}
