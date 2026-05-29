class ApiEndpoints {
  ApiEndpoints._();

  // Auth
  static const String login = '/auth/login';
  static const String register = '/auth/register';
  static const String registerOwner = '/auth/register-owner';
  static const String logout = '/auth/logout';
  static const String refresh = '/auth/refresh';
  static const String forgotPassword = '/auth/forgot-password';
  static const String resetPassword = '/auth/reset-password';

  // Mobile Home
  static const String mobileHome = '/mobile/home';
  static const String mobileCategories = '/mobile/categories';
  static const String mobileCheckout = '/mobile/checkout';
  static const String mobileBookingOptions = '/mobile/booking-options';
  static const String mobileBookings = '/mobile/bookings';
  static String mobileBookingDetail(String id) => '/mobile/bookings/$id';
  static String mobileBookingPaymentProof(String id) =>
      '/mobile/bookings/$id/payment-proof';
  static const String mobilePesanan = '/mobile/pesanan';
  static String mobilePesananDetail(String id) => '/mobile/pesanan/$id';
  static String mobilePesananPaymentProof(String id) =>
      '/mobile/pesanan/$id/payment-proof';
  static const String mobileAccount = '/mobile/account';
  static const String mobileAccountProfile = '/mobile/account/profile';
  static const String mobileAccountAddress = '/mobile/account/address';
  static const String mobileAccountAddresses = '/mobile/account/addresses';
  static String mobileAccountAddressItem(String id) =>
      '/mobile/account/addresses/$id';
  static String mobileAccountAddressPrimary(String id) =>
      '/mobile/account/addresses/$id/primary';
  static const String mobileAccountPets = '/mobile/account/pets';
  static String mobileAccountPet(String id) => '/mobile/account/pets/$id';

  // Banners
  static const String banners = '/banners';
  static String bannerById(String id) => '/banners/$id';

  // Categories
  static const String categories = '/categories';
  static String categoryById(String id) => '/categories/$id';

  // Products
  static const String products = '/products';
  static String productById(String id) => '/products/$id';

  // Grooming Services
  static const String services = '/groomings';
  static String serviceById(String id) => '/groomings/$id';

  // Customers & Pets
  static const String customers = '/customers';
  static String customerById(String id) => '/customers/$id';
  static const String pets = '/pets';
  static String petById(String id) => '/pets/$id';

  // Bookings
  static const String bookings = '/bookings';
  static String bookingById(String id) => '/bookings/$id';
  static String bookingStatus(String id) => '/bookings/$id/status';
  static String bookingPayment(String id) => '/bookings/$id/payment';

  // Orders / POS
  static const String orders = '/orders';
  static const String ordersUnpaid = '/orders/unpaid';
  static const String ordersDashboardStats = '/orders/dashboard-stats';
  static String orderById(String id) => '/orders/$id';
  static String orderStatus(String id) => '/orders/$id/status';
  static String orderPayment(String id) => '/orders/$id/payment';
  static String orderCancel(String id) => '/orders/$id/cancel';

  // Cart
  static const String cart = '/cart';
  static const String cartItems = '/cart/items';
  static String cartItem(String productId) => '/cart/items/$productId';

  // Users
  static const String users = '/users';
  static String userById(String id) => '/users/$id';
  static const String profileMe = '/users/me';
  static const String profileChangePassword = '/users/me/change-password';

  // Reports
  static const String reportsFinancial = '/reports/financial';
}
