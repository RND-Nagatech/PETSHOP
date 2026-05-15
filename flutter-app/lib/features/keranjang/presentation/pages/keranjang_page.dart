import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:pawcare/core/constants/app_constants.dart';
import 'package:pawcare/core/injector.dart';
import 'package:pawcare/core/router/route_names.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';
import 'package:pawcare/features/home/presentation/widgets/bottom_navigation/pawcare_bottom_navigation.dart';
import 'package:pawcare/features/keranjang/domain/entities/keranjang.dart';
import 'package:pawcare/features/keranjang/presentation/bloc/keranjang_bloc.dart';

class KeranjangPage extends StatelessWidget {
  final bool embedded;
  final ValueChanged<int>? onBottomNavTap;

  const KeranjangPage({super.key, this.embedded = false, this.onBottomNavTap});

  @override
  Widget build(BuildContext context) {
    if (embedded) return const _KeranjangBody();

    return BlocProvider(
      create: (_) => getIt<KeranjangBloc>()..add(const KeranjangRequested()),
      child: Scaffold(
        backgroundColor: const Color(0xFFFBFAFF),
        bottomNavigationBar: BlocBuilder<KeranjangBloc, KeranjangState>(
          builder: (context, state) {
            return PawCareBottomNavigation(
              currentIndex: 2,
              cartCount: state.keranjang.totalItems,
              onTap: onBottomNavTap ??
                  (index) {
                    if (index == 0) context.go(RouteNames.home);
                    if (index == 1) context.go(RouteNames.categories);
                  },
            );
          },
        ),
        body: const _KeranjangBody(),
      ),
    );
  }
}

class _KeranjangBody extends StatelessWidget {
  const _KeranjangBody();

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      bottom: false,
      child: BlocConsumer<KeranjangBloc, KeranjangState>(
        listener: (context, state) {
          if (state is KeranjangError) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(state.message)),
            );
          }
        },
        builder: (context, state) {
          final cart = state.keranjang;
          final isLoading =
              state is KeranjangLoading || state is KeranjangInitial;

          return RefreshIndicator(
            color: AppColors.primaryPurple,
            onRefresh: () async {
              context.read<KeranjangBloc>().add(const KeranjangRequested());
            },
            child: CustomScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              slivers: [
                SliverToBoxAdapter(
                  child: Padding(
                    padding: EdgeInsets.fromLTRB(18.w, 14.h, 18.w, 16.h),
                    child: _Header(cart: cart),
                  ),
                ),
                if (isLoading)
                  const SliverFillRemaining(
                    hasScrollBody: false,
                    child: Center(
                      child: CircularProgressIndicator(
                        color: AppColors.primaryPurple,
                      ),
                    ),
                  )
                else if (cart.items.isEmpty)
                  const SliverFillRemaining(
                    hasScrollBody: false,
                    child: _EmptyCart(),
                  )
                else ...[
                  SliverPadding(
                    padding: EdgeInsets.symmetric(horizontal: 18.w),
                    sliver: SliverList.separated(
                      itemCount: cart.items.length + 3,
                      separatorBuilder: (_, __) => SizedBox(height: 12.h),
                      itemBuilder: (context, index) {
                        if (index == 0) return const _FreeShippingCard();
                        if (index <= cart.items.length) {
                          final item = cart.items[index - 1];
                          return _CartItemCard(item: item);
                        }
                        if (index == cart.items.length + 1) {
                          return const _VoucherCard();
                        }
                        return _SummaryCard(cart: cart);
                      },
                    ),
                  ),
                  SliverToBoxAdapter(
                    child: Padding(
                      padding: EdgeInsets.fromLTRB(18.w, 18.h, 18.w, 9.h),
                      child: _CheckoutButton(cart: cart),
                    ),
                  ),
                  SliverToBoxAdapter(
                    child: Padding(
                      padding: EdgeInsets.only(bottom: 18.h),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.verified_user_outlined,
                              color: const Color(0xFF66709A), size: 16.sp),
                          SizedBox(width: 6.w),
                          Text(
                            'Belanja aman dan terpercaya',
                            style: AppTextStyles.caption.copyWith(
                              color: const Color(0xFF66709A),
                              fontSize: 12.sp,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ],
            ),
          );
        },
      ),
    );
  }
}

class _Header extends StatelessWidget {
  final Keranjang cart;

  const _Header({required this.cart});

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Keranjang',
                style: AppTextStyles.h3.copyWith(
                  color: const Color(0xFF111827),
                  fontSize: 25.sp,
                  fontWeight: FontWeight.w900,
                ),
              ),
              SizedBox(height: 6.h),
              Text(
                '${cart.totalItems} produk dalam keranjang',
                style: AppTextStyles.bodyMedium.copyWith(
                  color: const Color(0xFF4B557A),
                  fontSize: 14.sp,
                ),
              ),
            ],
          ),
        ),
        TextButton(
          onPressed: () {},
          style: TextButton.styleFrom(
            backgroundColor: AppColors.softPurple.withValues(alpha: 0.56),
            foregroundColor: AppColors.primaryPurple,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12.r),
            ),
            padding: EdgeInsets.symmetric(horizontal: 16.w, vertical: 10.h),
          ),
          child: Text(
            'Ubah',
            style: AppTextStyles.bodySmall.copyWith(
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
        SizedBox(width: 10.w),
        IconButton(
          onPressed: cart.items.isEmpty
              ? null
              : () =>
                  context.read<KeranjangBloc>().add(const KeranjangCleared()),
          icon: Icon(Icons.delete_outline_rounded, size: 22.sp),
          color: const Color(0xFF172055),
          style: IconButton.styleFrom(
            backgroundColor: Colors.white,
            side: const BorderSide(color: Color(0xFFDDE2F2)),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12.r),
            ),
          ),
        ),
      ],
    );
  }
}

class _FreeShippingCard extends StatelessWidget {
  const _FreeShippingCard();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: AppColors.softPurple.withValues(alpha: 0.25),
        borderRadius: BorderRadius.circular(12.r),
        border: Border.all(color: const Color(0xFFDCD5FF)),
      ),
      child: Row(
        children: [
          const _SoftIcon(icon: Icons.local_shipping_outlined),
          SizedBox(width: 12.w),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Yay! Kamu mendapatkan gratis ongkir',
                  style: AppTextStyles.bodyMedium.copyWith(
                    fontWeight: FontWeight.w800,
                    color: const Color(0xFF111827),
                  ),
                ),
                SizedBox(height: 4.h),
                Text(
                  'Belanja lagi Rp 0 untuk menikmati gratis ongkir',
                  style: AppTextStyles.bodySmall.copyWith(
                    color: const Color(0xFF172055),
                    fontSize: 12.sp,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _CartItemCard extends StatelessWidget {
  final KeranjangItem item;

  const _CartItemCard({required this.item});

  @override
  Widget build(BuildContext context) {
    final imageUrl = AppConstants.publicAssetUrl(item.imagePath);
    return Container(
      padding: EdgeInsets.all(12.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(13.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF18214D).withValues(alpha: 0.05),
            blurRadius: 18,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Row(
        children: [
          GestureDetector(
            onTap: () => context.read<KeranjangBloc>().add(
                  KeranjangItemSelectionChanged(
                    productId: item.productId,
                    selected: !item.selected,
                  ),
                ),
            child: AnimatedContainer(
              duration: AppConstants.shortAnimationDuration,
              width: 28.w,
              height: 28.w,
              decoration: BoxDecoration(
                color: item.selected
                    ? AppColors.primaryPurple
                    : const Color(0xFFF4F6FC),
                borderRadius: BorderRadius.circular(7.r),
                border: Border.all(
                  color: item.selected
                      ? AppColors.primaryPurple
                      : const Color(0xFFD8DDEF),
                ),
              ),
              child: item.selected
                  ? Icon(Icons.check_rounded, color: Colors.white, size: 20.sp)
                  : null,
            ),
          ),
          SizedBox(width: 11.w),
          ClipRRect(
            borderRadius: BorderRadius.circular(12.r),
            child: Container(
              width: 82.w,
              height: 96.h,
              color: const Color(0xFFF5F3FF),
              child: imageUrl.isEmpty
                  ? Icon(Icons.inventory_2_outlined,
                      color: AppColors.primaryPurple, size: 34.sp)
                  : CachedNetworkImage(
                      imageUrl: imageUrl,
                      fit: BoxFit.cover,
                      errorWidget: (_, __, ___) => Icon(
                        Icons.inventory_2_outlined,
                        color: AppColors.primaryPurple,
                        size: 34.sp,
                      ),
                    ),
            ),
          ),
          SizedBox(width: 11.w),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        item.category,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTextStyles.caption.copyWith(
                          color: AppColors.primaryPurple,
                          fontSize: 11.sp,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                    GestureDetector(
                      onTap: () => context
                          .read<KeranjangBloc>()
                          .add(KeranjangItemRemoved(item.productId)),
                      child: Icon(Icons.delete_outline_rounded,
                          color: const Color(0xFF4B557A), size: 19.sp),
                    ),
                  ],
                ),
                SizedBox(height: 3.h),
                Text(
                  item.name,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: AppTextStyles.bodyMedium.copyWith(
                    color: const Color(0xFF111827),
                    fontSize: 14.sp,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                SizedBox(height: 3.h),
                Text(
                  item.unit,
                  style: AppTextStyles.bodySmall.copyWith(
                    color: const Color(0xFF66709A),
                    fontSize: 11.5.sp,
                  ),
                ),
                SizedBox(height: 6.h),
                Container(
                  padding: EdgeInsets.symmetric(horizontal: 9.w, vertical: 4.h),
                  decoration: BoxDecoration(
                    color: const Color(0xFFDFF8EA),
                    borderRadius: BorderRadius.circular(99),
                  ),
                  child: Text(
                    item.stock > 0 ? 'Stok tersedia' : 'Stok habis',
                    style: AppTextStyles.caption.copyWith(
                      color: const Color(0xFF13934A),
                      fontSize: 10.sp,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
                SizedBox(height: 10.h),
                Row(
                  children: [
                    Expanded(
                      flex: 9,
                      child: Text(
                        _currency(item.price),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTextStyles.bodyMedium.copyWith(
                          color: AppColors.primaryPurple,
                          fontSize: 13.5.sp,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                    ),
                    SizedBox(width: 7.w),
                    _QtyStepper(item: item),
                    SizedBox(width: 7.w),
                    Expanded(
                      flex: 10,
                      child: Text(
                        _currency(item.subtotal),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        textAlign: TextAlign.right,
                        style: AppTextStyles.bodyMedium.copyWith(
                          color: AppColors.primaryPurple,
                          fontSize: 13.5.sp,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _QtyStepper extends StatelessWidget {
  final KeranjangItem item;

  const _QtyStepper({required this.item});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 30.h,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(9.r),
        border: Border.all(color: const Color(0xFFD8DDEF)),
      ),
      child: Row(
        children: [
          _QtyButton(
            icon: Icons.remove_rounded,
            onTap: item.qty <= 1
                ? null
                : () => context.read<KeranjangBloc>().add(
                      KeranjangItemQtyChanged(
                        productId: item.productId,
                        qty: item.qty - 1,
                      ),
                    ),
          ),
          SizedBox(
            width: 26.w,
            child: Text(
              '${item.qty}',
              textAlign: TextAlign.center,
              style: AppTextStyles.bodySmall.copyWith(
                color: const Color(0xFF172055),
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
          _QtyButton(
            icon: Icons.add_rounded,
            onTap: item.qty >= item.stock
                ? null
                : () => context.read<KeranjangBloc>().add(
                      KeranjangItemQtyChanged(
                        productId: item.productId,
                        qty: item.qty + 1,
                      ),
                    ),
          ),
        ],
      ),
    );
  }
}

class _QtyButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback? onTap;

  const _QtyButton({required this.icon, this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(9.r),
      child: SizedBox(
        width: 27.w,
        height: 30.h,
        child: Icon(
          icon,
          size: 16.sp,
          color:
              onTap == null ? const Color(0xFFB6BCD2) : const Color(0xFF172055),
        ),
      ),
    );
  }
}

class _VoucherCard extends StatelessWidget {
  const _VoucherCard();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(13.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
      ),
      child: Row(
        children: [
          const _SoftIcon(icon: Icons.local_activity_rounded),
          SizedBox(width: 11.w),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Punya kode voucher?',
                  style: AppTextStyles.bodyMedium.copyWith(
                    color: const Color(0xFF111827),
                    fontWeight: FontWeight.w800,
                  ),
                ),
                SizedBox(height: 4.h),
                Text(
                  'Gunakan voucher untuk dapatkan diskon',
                  style: AppTextStyles.bodySmall.copyWith(
                    color: const Color(0xFF172055),
                    fontSize: 12.sp,
                  ),
                ),
              ],
            ),
          ),
          Text(
            'Gunakan',
            style: AppTextStyles.bodySmall.copyWith(
              color: AppColors.primaryPurple,
              fontWeight: FontWeight.w800,
            ),
          ),
          Icon(Icons.chevron_right_rounded,
              color: AppColors.primaryPurple, size: 20.sp),
        ],
      ),
    );
  }
}

class _SummaryCard extends StatelessWidget {
  final Keranjang cart;

  const _SummaryCard({required this.cart});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(13.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Ringkasan Belanja',
            style: AppTextStyles.h5.copyWith(
              fontSize: 17.sp,
              color: const Color(0xFF111827),
              fontWeight: FontWeight.w900,
            ),
          ),
          SizedBox(height: 15.h),
          _SummaryRow(
            label: 'Subtotal (${cart.selectedItems} produk)',
            value: _currency(cart.subtotal),
          ),
          SizedBox(height: 12.h),
          _SummaryRow(
            label: 'Ongkos Kirim',
            value:
                cart.shippingFee <= 0 ? 'Gratis' : _currency(cart.shippingFee),
            valueColor: cart.shippingFee <= 0 ? const Color(0xFF13934A) : null,
            pill: cart.shippingFee <= 0,
          ),
          SizedBox(height: 15.h),
          Row(
            children: [
              Expanded(
                child: Text(
                  'Total Belanja',
                  style: AppTextStyles.bodyMedium.copyWith(
                    color: const Color(0xFF111827),
                    fontWeight: FontWeight.w900,
                  ),
                ),
              ),
              Text(
                _currency(cart.total),
                style: AppTextStyles.h4.copyWith(
                  color: AppColors.primaryPurple,
                  fontSize: 21.sp,
                  fontWeight: FontWeight.w900,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _SummaryRow extends StatelessWidget {
  final String label;
  final String value;
  final Color? valueColor;
  final bool pill;

  const _SummaryRow({
    required this.label,
    required this.value,
    this.valueColor,
    this.pill = false,
  });

  @override
  Widget build(BuildContext context) {
    final valueWidget = Text(
      value,
      style: AppTextStyles.bodySmall.copyWith(
        color: valueColor ?? const Color(0xFF172055),
        fontSize: 12.5.sp,
        fontWeight: FontWeight.w800,
      ),
    );

    return Row(
      children: [
        Expanded(
          child: Text(
            label,
            style: AppTextStyles.bodySmall.copyWith(
              color: const Color(0xFF4B557A),
              fontSize: 12.5.sp,
            ),
          ),
        ),
        if (pill)
          Container(
            padding: EdgeInsets.symmetric(horizontal: 9.w, vertical: 4.h),
            decoration: BoxDecoration(
              color: const Color(0xFFDFF8EA),
              borderRadius: BorderRadius.circular(99),
            ),
            child: valueWidget,
          )
        else
          valueWidget,
      ],
    );
  }
}

class _CheckoutButton extends StatelessWidget {
  final Keranjang cart;

  const _CheckoutButton({required this.cart});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 52.h,
      child: ElevatedButton(
        onPressed: cart.selectedItems == 0 ? null : () {},
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primaryPurple,
          disabledBackgroundColor: const Color(0xFFD8DDEF),
          foregroundColor: Colors.white,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(10.r),
          ),
          elevation: 14,
          shadowColor: AppColors.primaryPurple.withValues(alpha: 0.28),
        ),
        child: Text(
          'Checkout (${cart.selectedItems})',
          style: AppTextStyles.button.copyWith(
            color: Colors.white,
            fontSize: 16.sp,
            fontWeight: FontWeight.w800,
          ),
        ),
      ),
    );
  }
}

class _SoftIcon extends StatelessWidget {
  final IconData icon;

  const _SoftIcon({required this.icon});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 42.w,
      height: 42.w,
      decoration: const BoxDecoration(
        color: AppColors.softPurple,
        shape: BoxShape.circle,
      ),
      child: Icon(icon, color: AppColors.primaryPurple, size: 22.sp),
    );
  }
}

class _EmptyCart extends StatelessWidget {
  const _EmptyCart();

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.symmetric(horizontal: 32.w),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.shopping_cart_outlined,
              color: const Color(0xFFB6BCD2), size: 76.sp),
          SizedBox(height: 18.h),
          Text(
            'Keranjang kosong',
            style: AppTextStyles.h4.copyWith(
              color: const Color(0xFF111827),
              fontWeight: FontWeight.w900,
            ),
          ),
          SizedBox(height: 8.h),
          Text(
            'Tambahkan produk favoritmu dari beranda atau kategori.',
            textAlign: TextAlign.center,
            style: AppTextStyles.bodySmall.copyWith(
              color: const Color(0xFF66709A),
              height: 1.45,
            ),
          ),
        ],
      ),
    );
  }
}

String _currency(int value) {
  return NumberFormat.currency(
    locale: 'id_ID',
    symbol: 'Rp ',
    decimalDigits: 0,
  ).format(value);
}
