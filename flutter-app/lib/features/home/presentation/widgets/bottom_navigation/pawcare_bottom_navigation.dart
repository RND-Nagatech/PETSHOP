import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';

class PawCareBottomNavigation extends StatelessWidget {
  final int currentIndex;
  final ValueChanged<int>? onTap;
  final int cartCount;

  const PawCareBottomNavigation({
    required this.currentIndex,
    super.key,
    this.onTap,
    this.cartCount = 0,
  });

  @override
  Widget build(BuildContext context) {
    final items = [
      _BottomNavItem(icon: Icons.home_rounded, label: 'Beranda'),
      _BottomNavItem(icon: Icons.grid_view_rounded, label: 'Kategori'),
      _BottomNavItem(icon: Icons.shopping_cart_outlined, label: 'Keranjang'),
      _BottomNavItem(icon: Icons.receipt_long_outlined, label: 'Pesanan'),
      _BottomNavItem(icon: Icons.person_outline_rounded, label: 'Akun'),
    ];

    return Container(
      height: 82.h,
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF18214D).withValues(alpha: 0.08),
            blurRadius: 24,
            offset: const Offset(0, -10),
          ),
        ],
      ),
      child: SafeArea(
        top: false,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: List.generate(items.length, (index) {
            final item = items[index];
            final active = index == currentIndex;
            return Expanded(
              child: InkWell(
                onTap: onTap == null ? null : () => onTap!(index),
                child: Padding(
                  padding: EdgeInsets.only(top: 8.h),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Stack(
                        clipBehavior: Clip.none,
                        children: [
                          Icon(
                            item.icon,
                            size: 23.sp,
                            color: active
                                ? AppColors.primaryPurple
                                : const Color(0xFF172055),
                          ),
                          if (index == 2 && cartCount > 0)
                            Positioned(
                              top: -9.h,
                              right: -11.w,
                              child: Container(
                                height: 18.w,
                                constraints: BoxConstraints(minWidth: 18.w),
                                alignment: Alignment.center,
                                decoration: const BoxDecoration(
                                  color: Color(0xFFFF2E63),
                                  shape: BoxShape.circle,
                                ),
                                child: Text(
                                  '$cartCount',
                                  style: AppTextStyles.caption.copyWith(
                                    color: Colors.white,
                                    fontSize: 10.sp,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ),
                            ),
                        ],
                      ),
                      SizedBox(height: 4.h),
                      Text(
                        item.label,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTextStyles.caption.copyWith(
                          fontSize: 10.5.sp,
                          color: active
                              ? AppColors.primaryPurple
                              : const Color(0xFF172055),
                          fontWeight:
                              active ? FontWeight.w800 : FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            );
          }),
        ),
      ),
    );
  }
}

class _BottomNavItem {
  final IconData icon;
  final String label;

  _BottomNavItem({required this.icon, required this.label});
}
