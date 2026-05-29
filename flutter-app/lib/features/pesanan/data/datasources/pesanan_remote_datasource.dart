import 'package:dio/dio.dart';
import 'package:pawcare/core/constants/api_endpoints.dart';
import 'package:pawcare/core/network/dio_client.dart';
import 'package:pawcare/features/pesanan/data/models/pesanan_model.dart';

abstract class PesananRemoteDataSource {
  Future<List<PesananModel>> getPesanan({String? status});
  Future<PesananModel> getPesananDetail(String id);
  Future<PesananModel> uploadPaymentProof({
    required String id,
    required String paymentProofPath,
  });
}

class PesananRemoteDataSourceImpl implements PesananRemoteDataSource {
  final DioClient dioClient;

  PesananRemoteDataSourceImpl({required this.dioClient});

  @override
  Future<List<PesananModel>> getPesanan({String? status}) async {
    final response = await dioClient.get(
      ApiEndpoints.mobilePesanan,
      queryParameters: {
        if (status != null && status != 'all') 'status': status,
      },
    );
    final data = response.data is Map ? response.data['data'] : response.data;
    final list = data is List ? data : const [];
    return list
        .whereType<Map>()
        .map((item) => PesananModel.fromJson(Map<String, dynamic>.from(item)))
        .toList(growable: false);
  }

  @override
  Future<PesananModel> getPesananDetail(String id) async {
    final response = await dioClient.get(ApiEndpoints.mobilePesananDetail(id));
    return PesananModel.fromJson(_map(_data(response.data)));
  }

  @override
  Future<PesananModel> uploadPaymentProof({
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
      ApiEndpoints.mobilePesananPaymentProof(id),
      data: formData,
      options: Options(contentType: 'multipart/form-data'),
    );
    return PesananModel.fromJson(_map(_data(response.data)));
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
