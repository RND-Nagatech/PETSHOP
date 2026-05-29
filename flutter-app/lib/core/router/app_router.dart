import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:injectable/injectable.dart';
import 'package:pawcare/features/auth/presentation/pages/login_page.dart';
import 'package:pawcare/features/auth/presentation/pages/register_page.dart';
import 'package:pawcare/features/home/presentation/pages/home_page.dart';
import 'package:pawcare/features/booking_layanan/presentation/pages/booking_layanan_page.dart';
import 'package:pawcare/features/kategori/presentation/pages/category_detail_page.dart';
import 'package:pawcare/features/checkout/presentation/pages/checkout_page.dart';
import 'package:pawcare/features/keranjang/presentation/pages/keranjang_page.dart';
import 'package:pawcare/features/lihat_booking/presentation/pages/lihat_booking_page.dart';
import 'package:pawcare/features/pesanan/presentation/pages/pesanan_page.dart';
import 'package:pawcare/core/router/route_names.dart';

@singleton
class AppRouter {
  late final GoRouter router;

  AppRouter() {
    router = GoRouter(
      initialLocation: RouteNames.login,
      debugLogDiagnostics: true,
      routes: [
        GoRoute(
          path: RouteNames.login,
          name: RouteNames.login,
          pageBuilder: (context, state) => _buildPageWithTransition(
            context: context,
            state: state,
            child: const LoginPage(),
          ),
        ),
        GoRoute(
          path: RouteNames.register,
          name: RouteNames.register,
          pageBuilder: (context, state) => _buildPageWithTransition(
            context: context,
            state: state,
            child: const RegisterPage(),
            slideFromRight: true,
          ),
        ),
        GoRoute(
          path: RouteNames.home,
          name: RouteNames.home,
          pageBuilder: (context, state) => _buildPageWithTransition(
            context: context,
            state: state,
            child: const HomePage(),
          ),
        ),
        GoRoute(
          path: RouteNames.cart,
          name: RouteNames.cart,
          pageBuilder: (context, state) => _buildPageWithTransition(
            context: context,
            state: state,
            child: const KeranjangPage(),
            slideFromRight: true,
          ),
        ),
        GoRoute(
          path: RouteNames.checkout,
          name: RouteNames.checkout,
          pageBuilder: (context, state) => _buildPageWithTransition(
            context: context,
            state: state,
            child: const CheckoutPage(),
            slideFromRight: true,
          ),
        ),
        GoRoute(
          path: RouteNames.orders,
          name: RouteNames.orders,
          pageBuilder: (context, state) => _buildPageWithTransition(
            context: context,
            state: state,
            child: const PesananPage(),
            slideFromRight: true,
          ),
        ),
        GoRoute(
          path: RouteNames.bookingLayanan,
          name: RouteNames.bookingLayanan,
          pageBuilder: (context, state) {
            final serviceId = state.uri.queryParameters['serviceId'];
            return _buildPageWithTransition(
              context: context,
              state: state,
              child: BookingLayananPage(initialServiceId: serviceId),
              slideFromRight: true,
            );
          },
        ),
        GoRoute(
          path: RouteNames.lihatBooking,
          name: RouteNames.lihatBooking,
          pageBuilder: (context, state) => _buildPageWithTransition(
            context: context,
            state: state,
            child: const LihatBookingPage(),
            slideFromRight: true,
          ),
        ),
        GoRoute(
          path: RouteNames.categoryDetail,
          name: RouteNames.categoryDetail,
          pageBuilder: (context, state) {
            final categoryId = state.pathParameters['categoryId'] ?? '';
            final categoryName =
                state.uri.queryParameters['name'] ?? 'Kategori';
            final categoryType = state.uri.queryParameters['type'] ?? 'product';
            final targetValue =
                state.uri.queryParameters['target'] ?? categoryName;

            return _buildPageWithTransition(
              context: context,
              state: state,
              child: CategoryDetailPage(
                categoryId: categoryId,
                categoryName: categoryName,
                categoryType: categoryType,
                targetValue: targetValue,
              ),
              slideFromRight: true,
            );
          },
        ),
      ],
      errorBuilder: (context, state) => Scaffold(
        body: Center(
          child: Text('Page not found: ${state.uri}'),
        ),
      ),
    );
  }

  CustomTransitionPage _buildPageWithTransition({
    required BuildContext context,
    required GoRouterState state,
    required Widget child,
    bool slideFromRight = false,
  }) {
    return CustomTransitionPage(
      key: state.pageKey,
      child: child,
      transitionsBuilder: (context, animation, secondaryAnimation, child) {
        if (slideFromRight) {
          return SlideTransition(
            position: Tween<Offset>(
              begin: const Offset(1, 0),
              end: Offset.zero,
            ).animate(
              CurvedAnimation(parent: animation, curve: Curves.easeOutCubic),
            ),
            child: child,
          );
        }

        return FadeTransition(
          opacity: CurveTween(curve: Curves.easeInOut).animate(animation),
          child: child,
        );
      },
    );
  }
}
