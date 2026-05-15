class AppConstants {
  AppConstants._();

  // App Info
  static const String appName = 'PawCare';
  static const String appTagline = 'Petshop & Grooming';

  // API
  static const String baseUrl = 'http://192.168.100.131:3003/api/v1';
  static const Duration connectionTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 30);

  static String publicAssetUrl(String path) {
    if (path.isEmpty) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;

    final origin = baseUrl.replaceFirst(RegExp(r'/api/v\d+$'), '');
    final normalizedPath = path.startsWith('/') ? path : '/$path';
    return '$origin$normalizedPath';
  }

  // Storage Keys
  static const String accessTokenKey = 'access_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userDataKey = 'user_data';
  static const String isLoggedInKey = 'is_logged_in';

  // Validation
  static const int minPasswordLength = 8;
  static const int maxPasswordLength = 50;

  // UI
  static const double defaultPadding = 24.0;
  static const double defaultRadius = 16.0;
  static const double cardRadius = 24.0;
  static const double buttonHeight = 56.0;

  // Animation
  static const Duration defaultAnimationDuration = Duration(milliseconds: 300);
  static const Duration shortAnimationDuration = Duration(milliseconds: 150);
  static const Duration longAnimationDuration = Duration(milliseconds: 500);
}
