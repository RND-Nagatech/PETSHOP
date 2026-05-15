import 'package:pawcare/core/constants/api_endpoints.dart';
import 'package:pawcare/core/network/dio_client.dart';

import 'package:pawcare/features/keranjang/data/models/keranjang_model.dart';

abstract class KeranjangRemoteDataSource {
  Future<KeranjangModel> getKeranjang();
  Future<KeranjangModel> addItem(String productId, {int qty = 1});
  Future<KeranjangModel> updateItem(
    String productId, {
    int? qty,
    bool? selected,
  });
  Future<KeranjangModel> removeItem(String productId);
  Future<KeranjangModel> clear();
}

class KeranjangRemoteDataSourceImpl implements KeranjangRemoteDataSource {
  final DioClient dioClient;

  KeranjangRemoteDataSourceImpl({required this.dioClient});

  @override
  Future<KeranjangModel> getKeranjang() async {
    final response = await dioClient.get(ApiEndpoints.cart);
    return KeranjangModel.fromJson(_data(response.data));
  }

  @override
  Future<KeranjangModel> addItem(String productId, {int qty = 1}) async {
    final response = await dioClient.post(
      ApiEndpoints.cartItems,
      data: {'productId': productId, 'qty': qty},
    );
    return KeranjangModel.fromJson(_data(response.data));
  }

  @override
  Future<KeranjangModel> updateItem(
    String productId, {
    int? qty,
    bool? selected,
  }) async {
    final response = await dioClient.patch(
      ApiEndpoints.cartItem(productId),
      data: {
        if (qty != null) 'qty': qty,
        if (selected != null) 'selected': selected,
      },
    );
    return KeranjangModel.fromJson(_data(response.data));
  }

  @override
  Future<KeranjangModel> removeItem(String productId) async {
    final response = await dioClient.delete(ApiEndpoints.cartItem(productId));
    return KeranjangModel.fromJson(_data(response.data));
  }

  @override
  Future<KeranjangModel> clear() async {
    final response = await dioClient.delete(ApiEndpoints.cart);
    return KeranjangModel.fromJson(_data(response.data));
  }

  Map<String, dynamic> _data(dynamic response) {
    if (response is Map && response['data'] is Map) {
      return Map<String, dynamic>.from(response['data'] as Map);
    }
    if (response is Map) return Map<String, dynamic>.from(response);
    return const {};
  }
}
