import 'package:dio/dio.dart';
import 'package:pawcare/core/constants/api_endpoints.dart';
import 'package:pawcare/core/network/dio_client.dart';
import 'package:pawcare/features/akun/data/models/akun_model.dart';

abstract class AkunRemoteDataSource {
  Future<AkunDataModel> getAkun();
  Future<AkunDataModel> updateProfile(Map<String, dynamic> data);
  Future<AkunDataModel> updateAddress(Map<String, dynamic> data);
  Future<AkunDataModel> createAddress(Map<String, dynamic> data);
  Future<AkunDataModel> updateAddressItem(
      String addressId, Map<String, dynamic> data);
  Future<AkunDataModel> setPrimaryAddress(String addressId);
  Future<AkunDataModel> deleteAddress(String addressId);
  Future<AkunDataModel> createPet(Map<String, dynamic> data);
  Future<AkunDataModel> updatePet(String petId, Map<String, dynamic> data);
  Future<AkunDataModel> deletePet(String petId);
}

class AkunRemoteDataSourceImpl implements AkunRemoteDataSource {
  final DioClient dioClient;

  AkunRemoteDataSourceImpl({required this.dioClient});

  @override
  Future<AkunDataModel> getAkun() async {
    final response =
        await _request(() => dioClient.get(ApiEndpoints.mobileAccount));
    return AkunDataModel.fromJson(_data(response));
  }

  @override
  Future<AkunDataModel> updateProfile(Map<String, dynamic> data) async {
    final response = await _request(
      () => dioClient.patch(ApiEndpoints.mobileAccountProfile, data: data),
    );
    return AkunDataModel.fromJson(_data(response));
  }

  @override
  Future<AkunDataModel> updateAddress(Map<String, dynamic> data) async {
    final response = await _request(
      () => dioClient.patch(ApiEndpoints.mobileAccountAddress, data: data),
    );
    return AkunDataModel.fromJson(_data(response));
  }

  @override
  Future<AkunDataModel> createAddress(Map<String, dynamic> data) async {
    final response = await _request(
      () => dioClient.post(ApiEndpoints.mobileAccountAddresses, data: data),
    );
    return AkunDataModel.fromJson(_data(response));
  }

  @override
  Future<AkunDataModel> updateAddressItem(
      String addressId, Map<String, dynamic> data) async {
    final response = await _request(
      () => dioClient.patch(
        ApiEndpoints.mobileAccountAddressItem(addressId),
        data: data,
      ),
    );
    return AkunDataModel.fromJson(_data(response));
  }

  @override
  Future<AkunDataModel> setPrimaryAddress(String addressId) async {
    final response = await _request(
      () =>
          dioClient.patch(ApiEndpoints.mobileAccountAddressPrimary(addressId)),
    );
    return AkunDataModel.fromJson(_data(response));
  }

  @override
  Future<AkunDataModel> deleteAddress(String addressId) async {
    final response = await _request(
      () => dioClient.delete(ApiEndpoints.mobileAccountAddressItem(addressId)),
    );
    return AkunDataModel.fromJson(_data(response));
  }

  @override
  Future<AkunDataModel> createPet(Map<String, dynamic> data) async {
    final response = await _request(
      () => dioClient.post(ApiEndpoints.mobileAccountPets, data: data),
    );
    return AkunDataModel.fromJson(_extractAccount(response));
  }

  @override
  Future<AkunDataModel> updatePet(
      String petId, Map<String, dynamic> data) async {
    final response = await _request(
      () => dioClient.patch(ApiEndpoints.mobileAccountPet(petId), data: data),
    );
    return AkunDataModel.fromJson(_extractAccount(response));
  }

  @override
  Future<AkunDataModel> deletePet(String petId) async {
    final response = await _request(
      () => dioClient.delete(ApiEndpoints.mobileAccountPet(petId)),
    );
    return AkunDataModel.fromJson(_data(response));
  }

  Future<Response> _request(Future<Response> Function() request) async {
    try {
      return await request();
    } on DioException catch (error) {
      final data = error.response?.data;
      final message = data is Map ? data['message'] : null;
      throw Exception(message ?? 'Gagal memuat data akun');
    }
  }

  Map<String, dynamic> _data(Response response) {
    final body = response.data;
    if (body is Map && body['data'] is Map) {
      return Map<String, dynamic>.from(body['data'] as Map);
    }
    return <String, dynamic>{};
  }

  Map<String, dynamic> _extractAccount(Response response) {
    final data = _data(response);
    if (data['account'] is Map) {
      return Map<String, dynamic>.from(data['account'] as Map);
    }
    return data;
  }
}
