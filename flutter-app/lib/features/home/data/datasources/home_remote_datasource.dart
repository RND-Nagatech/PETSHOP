import 'package:dio/dio.dart';
import 'package:pawcare/core/constants/api_endpoints.dart';
import 'package:pawcare/core/network/dio_client.dart';

import 'package:pawcare/features/home/data/models/home_model.dart';

abstract class HomeRemoteDataSource {
  Future<HomeModel> getHome();
}

class HomeRemoteDataSourceImpl implements HomeRemoteDataSource {
  final DioClient dioClient;

  HomeRemoteDataSourceImpl({required this.dioClient});

  @override
  Future<HomeModel> getHome() async {
    try {
      final response = await dioClient.get(ApiEndpoints.mobileHome);
      return HomeModel.fromJson(response.data['data'] ?? {});
    } on DioException catch (error) {
      final message = error.response?.data['message'] ??
          'Gagal memuat data beranda. Coba lagi.';
      throw Exception(message);
    }
  }
}
