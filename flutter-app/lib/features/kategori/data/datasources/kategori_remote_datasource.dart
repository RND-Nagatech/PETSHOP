import 'package:dio/dio.dart';
import 'package:pawcare/core/constants/api_endpoints.dart';
import 'package:pawcare/core/network/dio_client.dart';
import 'package:pawcare/features/kategori/data/models/kategori_model.dart';

abstract class KategoriRemoteDataSource {
  Future<KategoriModel> getKategori();
  Future<CategoryDetailModel> getCategoryDetail({
    required String categoryId,
    required String categoryName,
    required String categoryType,
    required String targetValue,
    String? search,
  });
}

class KategoriRemoteDataSourceImpl implements KategoriRemoteDataSource {
  final DioClient dioClient;

  KategoriRemoteDataSourceImpl({required this.dioClient});

  @override
  Future<KategoriModel> getKategori() async {
    try {
      final response = await dioClient.get(ApiEndpoints.mobileCategories);
      return KategoriModel.fromJson(response.data['data'] ?? {});
    } on DioException catch (error) {
      final message = error.response?.data['message'] ??
          'Gagal memuat kategori. Coba lagi.';
      throw Exception(message);
    }
  }

  @override
  Future<CategoryDetailModel> getCategoryDetail({
    required String categoryId,
    required String categoryName,
    required String categoryType,
    required String targetValue,
    String? search,
  }) async {
    try {
      final isProduct = categoryType == 'product';
      final response = await dioClient.get(
        isProduct ? ApiEndpoints.products : ApiEndpoints.services,
        queryParameters: {
          if (isProduct) 'kategori': targetValue else 'category': targetValue,
          'status': 'active',
          if (search != null && search.trim().isNotEmpty)
            'search': search.trim(),
        },
      );
      final data = response.data['data'] ?? const [];

      if (isProduct) {
        return CategoryDetailModel.fromProductJson(
          categoryId: categoryId,
          categoryName: categoryName,
          value: data,
        );
      }

      return CategoryDetailModel.fromServiceJson(
        categoryId: categoryId,
        categoryName: categoryName,
        value: data,
      );
    } on DioException catch (error) {
      final message = error.response?.data['message'] ??
          'Gagal memuat data kategori. Coba lagi.';
      throw Exception(message);
    }
  }
}
