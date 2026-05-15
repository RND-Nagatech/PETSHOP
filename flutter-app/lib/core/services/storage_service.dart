import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../constants/app_constants.dart';

class StorageService {
  final SharedPreferences sharedPreferences;
  final FlutterSecureStorage secureStorage;
  
  StorageService({
    required this.sharedPreferences,
    required this.secureStorage,
  });
  
  // Token Management
  Future<void> saveAccessToken(String token) async {
    await secureStorage.write(
      key: AppConstants.accessTokenKey,
      value: token,
    );
  }
  
  Future<String?> getAccessToken() async {
    return await secureStorage.read(key: AppConstants.accessTokenKey);
  }
  
  Future<void> saveRefreshToken(String token) async {
    await secureStorage.write(
      key: AppConstants.refreshTokenKey,
      value: token,
    );
  }
  
  Future<String?> getRefreshToken() async {
    return await secureStorage.read(key: AppConstants.refreshTokenKey);
  }
  
  Future<void> clearTokens() async {
    await secureStorage.delete(key: AppConstants.accessTokenKey);
    await secureStorage.delete(key: AppConstants.refreshTokenKey);
  }
  
  // User Data
  Future<void> saveUserData(Map<String, dynamic> userData) async {
    await sharedPreferences.setString(
      AppConstants.userDataKey,
      jsonEncode(userData),
    );
  }
  
  Future<Map<String, dynamic>?> getUserData() async {
    final data = sharedPreferences.getString(AppConstants.userDataKey);
    if (data != null) {
      return jsonDecode(data) as Map<String, dynamic>;
    }
    return null;
  }
  
  // Login Status
  Future<void> setLoggedIn(bool value) async {
    await sharedPreferences.setBool(AppConstants.isLoggedInKey, value);
  }
  
  Future<bool> isLoggedIn() async {
    return sharedPreferences.getBool(AppConstants.isLoggedInKey) ?? false;
  }
  
  // Clear All
  Future<void> clearAll() async {
    await clearTokens();
    await sharedPreferences.clear();
  }
}
