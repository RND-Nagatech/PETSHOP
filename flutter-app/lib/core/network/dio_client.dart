import 'package:dio/dio.dart';
import 'package:pawcare/core/constants/api_endpoints.dart';
import 'package:pretty_dio_logger/pretty_dio_logger.dart';
import 'package:pawcare/core/services/storage_service.dart';

class DioClient {
  final Dio dio;
  final StorageService storageService;

  DioClient({
    required this.dio,
    required this.storageService,
  }) {
    _setupInterceptors();
  }

  void _setupInterceptors() {
    dio.interceptors.addAll([
      PrettyDioLogger(
        requestHeader: true,
        requestBody: true,
        responseBody: true,
        responseHeader: false,
        error: true,
        compact: false,
        maxWidth: 90,
        // ignore: avoid_print
        logPrint: (object) {
          // Custom log formatting with emojis and borders
          final message = object.toString();
          if (message.contains('REQUEST')) {
            print('🚀 ════════════════════════════════════════════════════════════════');
            print(object);
            print('═══════════════════════════════════════════════════════════════════');
          } else if (message.contains('RESPONSE') && !message.contains('ERROR')) {
            print('✅ ════════════════════════════════════════════════════════════════');
            print(object);
            print('═══════════════════════════════════════════════════════════════════');
          } else if (message.contains('ERROR')) {
            print('❌ ════════════════════════════════════════════════════════════════');
            print(object);
            print('═══════════════════════════════════════════════════════════════════');
          } else {
            print(object);
          }
        },
      ),
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          // Add auth token if available
          final token = await storageService.getAccessToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          return handler.next(options);
        },
        onError: (error, handler) async {
          // Handle 401 Unauthorized
          if (error.response?.statusCode == 401) {
            // Try to refresh token
            final refreshed = await _refreshToken();
            if (refreshed) {
              // Retry the request
              return handler.resolve(await _retry(error.requestOptions));
            } else {
              // Clear storage and redirect to login
              await storageService.clearAll();
            }
          }
          return handler.next(error);
        },
      ),
    ]);
  }

  Future<bool> _refreshToken() async {
    try {
      // ignore: avoid_print
      print('🔄 ════════════════════════════════════════════════════════════════');
      // ignore: avoid_print
      print('🔄 Attempting to refresh access token...');
      // ignore: avoid_print
      print('═══════════════════════════════════════════════════════════════════');
      
      final refreshToken = await storageService.getRefreshToken();
      if (refreshToken == null) {
        // ignore: avoid_print
        print('❌ No refresh token available');
        return false;
      }

      final response = await dio.post(
        ApiEndpoints.refresh,
        data: {'refreshToken': refreshToken},
      );

      if (response.statusCode == 200) {
        final newAccessToken = response.data['data']['accessToken'];
        final newRefreshToken = response.data['data']['refreshToken'];

        await storageService.saveAccessToken(newAccessToken);
        await storageService.saveRefreshToken(newRefreshToken);

        // ignore: avoid_print
        print('✅ ════════════════════════════════════════════════════════════════');
        // ignore: avoid_print
        print('✅ Token refreshed successfully!');
        // ignore: avoid_print
        print('═══════════════════════════════════════════════════════════════════');

        return true;
      }
      return false;
    } catch (e) {
      // ignore: avoid_print
      print('❌ ════════════════════════════════════════════════════════════════');
      // ignore: avoid_print
      print('❌ Token refresh failed: $e');
      // ignore: avoid_print
      print('═══════════════════════════════════════════════════════════════════');
      return false;
    }
  }

  Future<Response<dynamic>> _retry(RequestOptions requestOptions) async {
    final options = Options(
      method: requestOptions.method,
      headers: requestOptions.headers,
    );

    return dio.request<dynamic>(
      requestOptions.path,
      data: requestOptions.data,
      queryParameters: requestOptions.queryParameters,
      options: options,
    );
  }

  // GET Request
  Future<Response> get(
    String path, {
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await dio.get(
      path,
      queryParameters: queryParameters,
      options: options,
    );
  }

  // POST Request
  Future<Response> post(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await dio.post(
      path,
      data: data,
      queryParameters: queryParameters,
      options: options,
    );
  }

  // PUT Request
  Future<Response> put(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await dio.put(
      path,
      data: data,
      queryParameters: queryParameters,
      options: options,
    );
  }

  // DELETE Request
  Future<Response> delete(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await dio.delete(
      path,
      data: data,
      queryParameters: queryParameters,
      options: options,
    );
  }

  // PATCH Request
  Future<Response> patch(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await dio.patch(
      path,
      data: data,
      queryParameters: queryParameters,
      options: options,
    );
  }
}
