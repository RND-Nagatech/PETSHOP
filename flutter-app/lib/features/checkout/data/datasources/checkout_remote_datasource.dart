import 'package:dio/dio.dart';
import 'package:pawcare/core/constants/api_endpoints.dart';
import 'package:pawcare/core/network/dio_client.dart';

import 'package:pawcare/features/checkout/data/models/checkout_model.dart';

abstract class CheckoutRemoteDataSource {
  Future<CheckoutModel> getCheckout();
  Future<CheckoutOrderModel> submitCheckout({
    required String paymentMethod,
    String? paymentProofPath,
  });
}

class CheckoutRemoteDataSourceImpl implements CheckoutRemoteDataSource {
  final DioClient dioClient;

  CheckoutRemoteDataSourceImpl({required this.dioClient});

  @override
  Future<CheckoutModel> getCheckout() async {
    final responses = await Future.wait<Response>([
      dioClient.get(ApiEndpoints.cart),
      dioClient.get(ApiEndpoints.mobileAccount),
    ]);

    return CheckoutModel.fromSources(
      cart: _data(responses[0].data),
      account: _data(responses[1].data),
    );
  }

  @override
  Future<CheckoutOrderModel> submitCheckout({
    required String paymentMethod,
    String? paymentProofPath,
  }) async {
    final formData = FormData.fromMap({
      'paymentMethod': paymentMethod,
      if (paymentProofPath != null && paymentProofPath.isNotEmpty)
        'paymentProof': await MultipartFile.fromFile(
          paymentProofPath,
          filename: paymentProofPath.split('/').last,
        ),
    });
    final response = await dioClient.post(
      ApiEndpoints.mobileCheckout,
      data: formData,
      options: Options(contentType: 'multipart/form-data'),
    );
    final data = _data(response.data);
    return CheckoutOrderModel.fromJson(_map(data['pesanan'] ?? data['order']));
  }

  Map<String, dynamic> _data(dynamic response) {
    if (response is Map && response['data'] is Map) {
      return Map<String, dynamic>.from(response['data'] as Map);
    }
    if (response is Map) return Map<String, dynamic>.from(response);
    return <String, dynamic>{};
  }

  Map<String, dynamic> _map(dynamic value) {
    if (value is Map<String, dynamic>) return value;
    if (value is Map) return Map<String, dynamic>.from(value);
    return <String, dynamic>{};
  }
}
