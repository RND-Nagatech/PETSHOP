import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:pawcare/core/constants/app_constants.dart';
import 'package:pawcare/core/injector.dart';
import 'package:pawcare/core/router/route_names.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';
import 'package:pawcare/features/home/presentation/widgets/bottom_navigation/pawcare_bottom_navigation.dart';
import 'package:pawcare/features/kategori/domain/entities/kategori.dart';
import 'package:pawcare/features/kategori/presentation/bloc/kategori_bloc.dart';
import 'package:pawcare/features/keranjang/presentation/bloc/keranjang_bloc.dart';

class KategoriPage extends StatefulWidget {
  final bool embedded;
  final VoidCallback? onBack;

  const KategoriPage({super.key, this.embedded = false, this.onBack});

  @override
  State<KategoriPage> createState() => _KategoriPageState();
}

class _KategoriPageState extends State<KategoriPage>
    with SingleTickerProviderStateMixin {
  late final AnimationController _flyController;
  OverlayEntry? _flyEntry;

  @override
  void initState() {
    super.initState();
    _flyController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 720),
    );
  }

  @override
  void dispose() {
    _flyEntry?.remove();
    _flyController.dispose();
    super.dispose();
  }

  Future<void> _runFlyToCart(Offset startPosition, IconData icon) async {
    _flyEntry?.remove();
    _flyController.reset();

    final media = MediaQuery.of(context);
    final endPosition =
        Offset(media.size.width - 58.w, media.padding.top + 42.h);
    final curved = CurvedAnimation(
      parent: _flyController,
      curve: Curves.easeInOutCubic,
    );

    _flyEntry = OverlayEntry(
      builder: (_) => AnimatedBuilder(
        animation: curved,
        builder: (_, __) {
          final position =
              Offset.lerp(startPosition, endPosition, curved.value)!;
          final scale = 1 - (curved.value * 0.48);
          return Positioned(
            left: position.dx - 18.w,
            top: position.dy - 18.w,
            child: IgnorePointer(
              child: Transform.scale(
                scale: scale,
                child: Opacity(
                  opacity: (1 - curved.value).clamp(0.0, 1.0),
                  child: Container(
                    width: 38.w,
                    height: 38.w,
                    decoration: BoxDecoration(
                      color: AppColors.primaryPurple,
                      shape: BoxShape.circle,
                      boxShadow: [
                        BoxShadow(
                          color:
                              AppColors.primaryPurple.withValues(alpha: 0.28),
                          blurRadius: 18,
                          offset: const Offset(0, 8),
                        ),
                      ],
                    ),
                    child: Icon(icon, color: Colors.white, size: 20.sp),
                  ),
                ),
              ),
            ),
          );
        },
      ),
    );

    Overlay.of(context).insert(_flyEntry!);
    await _flyController.forward();
    _flyEntry?.remove();
    _flyEntry = null;
  }

  @override
  Widget build(BuildContext context) {
    final body = BlocProvider(
      create: (_) => getIt<KategoriBloc>()..add(const KategoriRequested()),
      child: _KategoriBody(
        onBack: widget.onBack,
        onFlyToCart: _runFlyToCart,
      ),
    );

    if (widget.embedded) return body;

    return BlocProvider(
      create: (_) => getIt<KeranjangBloc>()..add(const KeranjangRequested()),
      child: Scaffold(
        backgroundColor: Colors.white,
        bottomNavigationBar: BlocBuilder<KeranjangBloc, KeranjangState>(
          builder: (context, cartState) {
            return PawCareBottomNavigation(
              currentIndex: 1,
              cartCount: cartState.keranjang.totalItems,
              onTap: (index) {
                if (index == 0) context.go(RouteNames.home);
                if (index == 2) context.go(RouteNames.cart);
              },
            );
          },
        ),
        body: body,
      ),
    );
  }
}

class _KategoriBody extends StatelessWidget {
  final VoidCallback? onBack;
  final Future<void> Function(Offset startPosition, IconData icon) onFlyToCart;

  const _KategoriBody({required this.onFlyToCart, this.onBack});

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      bottom: false,
      child: ColoredBox(
        color: const Color(0xFFFBFAFF),
        child: BlocBuilder<KategoriBloc, KategoriState>(
          builder: (context, state) {
            final isLoading =
                state is KategoriLoading || state is KategoriInitial;
            final data = state is KategoriLoaded
                ? state.data
                : const KategoriData.empty();

            return Column(
              children: [
                BlocBuilder<KeranjangBloc, KeranjangState>(
                  builder: (context, cartState) {
                    return _KategoriHeader(
                      onBack: onBack,
                      cartCount: cartState.keranjang.totalItems,
                    );
                  },
                ),
                Expanded(
                  child: RefreshIndicator(
                    color: AppColors.primaryPurple,
                    onRefresh: () async {
                      context
                          .read<KategoriBloc>()
                          .add(const KategoriRefreshed());
                    },
                    child: CustomScrollView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      slivers: [
                        SliverToBoxAdapter(
                          child: Padding(
                            padding:
                                EdgeInsets.fromLTRB(18.w, 22.h, 18.w, 18.h),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                if (state is KategoriError)
                                  _ErrorCard(
                                    message: state.message,
                                    onRetry: () => context
                                        .read<KategoriBloc>()
                                        .add(const KategoriRequested()),
                                  )
                                else ...[
                                  _SectionHeader(
                                    title: 'Kategori Produk',
                                  ),
                                  SizedBox(height: 14.h),
                                  isLoading
                                      ? const _CategoryGridSkeleton()
                                      : _ProductCategoryGrid(
                                          items: data.productCategories,
                                          onTap: onFlyToCart,
                                        ),
                                  SizedBox(height: 26.h),
                                  const Divider(color: Color(0xFFE8EAF4)),
                                  SizedBox(height: 24.h),
                                  _SectionHeader(
                                    title: 'Kategori Layanan',
                                  ),
                                  SizedBox(height: 14.h),
                                  isLoading
                                      ? const _ServiceGridSkeleton()
                                      : _ServiceCategoryGrid(
                                          items: data.serviceCategories,
                                          onTap: onFlyToCart,
                                        ),
                                ],
                              ],
                            ),
                          ),
                        ),
                        SliverToBoxAdapter(child: SizedBox(height: 18.h)),
                      ],
                    ),
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}

class _KategoriHeader extends StatelessWidget {
  final VoidCallback? onBack;
  final int cartCount;

  const _KategoriHeader({required this.cartCount, this.onBack});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.fromLTRB(18.w, 12.h, 18.w, 12.h),
      decoration: BoxDecoration(
        color: const Color(0xFFFBFAFF).withValues(alpha: 0.98),
        border: const Border(
          bottom: BorderSide(color: Color(0xFFE8EAF4)),
        ),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF18214D).withValues(alpha: 0.04),
            blurRadius: 18,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Row(
        children: [
          IconButton(
            onPressed: () {
              if (onBack != null) {
                onBack!();
                return;
              }
              if (context.canPop()) {
                context.pop();
              } else {
                context.go(RouteNames.home);
              }
            },
            icon: Icon(Icons.arrow_back_rounded,
                color: AppColors.primaryPurple, size: 28.sp),
            padding: EdgeInsets.zero,
            constraints: BoxConstraints.tight(Size(40.w, 40.w)),
          ),
          Expanded(
            child: Text(
              'Kategori',
              textAlign: TextAlign.center,
              style: AppTextStyles.h3.copyWith(
                fontSize: 22.sp,
                fontWeight: FontWeight.w800,
                color: const Color(0xFF111827),
              ),
            ),
          ),
          InkWell(
            onTap: () => context.go(RouteNames.cart),
            borderRadius: BorderRadius.circular(99),
            child: Stack(
              clipBehavior: Clip.none,
              children: [
                SizedBox(
                  width: 40.w,
                  height: 40.w,
                  child: Icon(Icons.shopping_cart_outlined,
                      color: const Color(0xFF172055), size: 28.sp),
                ),
                if (cartCount > 0)
                  Positioned(
                    top: -4.h,
                    right: -2.w,
                    child: Container(
                      height: 20.w,
                      constraints: BoxConstraints(minWidth: 20.w),
                      alignment: Alignment.center,
                      padding: EdgeInsets.symmetric(horizontal: 5.w),
                      decoration: const BoxDecoration(
                        color: Color(0xFFE92E63),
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
          ),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  final VoidCallback? onSeeAll;

  const _SectionHeader({required this.title, this.onSeeAll});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text(
            title,
            style: AppTextStyles.h4.copyWith(
              color: const Color(0xFF111827),
              fontSize: 18.sp,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
        if (onSeeAll != null)
          InkWell(
            onTap: onSeeAll,
            borderRadius: BorderRadius.circular(99),
            child: Row(
              children: [
                Text(
                  'Lihat Semua',
                  style: AppTextStyles.link.copyWith(fontSize: 13.sp),
                ),
                SizedBox(width: 4.w),
                Icon(Icons.chevron_right_rounded,
                    color: AppColors.primaryPurple, size: 22.sp),
              ],
            ),
          ),
      ],
    );
  }
}

class _ProductCategoryGrid extends StatelessWidget {
  final List<KategoriItem> items;
  final Future<void> Function(Offset startPosition, IconData icon) onTap;

  const _ProductCategoryGrid({required this.items, required this.onTap});

  @override
  Widget build(BuildContext context) {
    if (items.isEmpty) {
      return const _EmptyCard(message: 'Kategori produk belum tersedia.');
    }

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: items.length,
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 3,
        mainAxisSpacing: 12.h,
        crossAxisSpacing: 12.w,
        childAspectRatio: 0.76,
      ),
      itemBuilder: (context, index) {
        final item = items[index];
        final icon = _categoryIcon(item.icon);
        return _ProductCategoryCard(
          item: item,
          icon: icon,
          onTap: (position) => onTap(position, icon),
        );
      },
    );
  }
}

class _ProductCategoryCard extends StatelessWidget {
  final KategoriItem item;
  final IconData icon;
  final ValueChanged<Offset> onTap;

  const _ProductCategoryCard({
    required this.item,
    required this.icon,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final color = _parseColor(item.color);
    return GestureDetector(
      onTap: () {
        context.push(
          '/kategori/${item.id}?name=${Uri.encodeComponent(item.name)}&type=product&target=${Uri.encodeComponent(item.targetValue)}',
        );
      },
      child: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12.r),
          border: Border.all(color: const Color(0xFFE1E5F2)),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF18214D).withValues(alpha: 0.05),
              blurRadius: 16,
              offset: const Offset(0, 9),
            ),
          ],
        ),
        child: Column(
          children: [
            Expanded(
              child: _CategoryVisual(
                item: item,
                icon: icon,
                color: color,
                radius: BorderRadius.vertical(top: Radius.circular(12.r)),
              ),
            ),
            Padding(
              padding: EdgeInsets.fromLTRB(7.w, 8.h, 7.w, 10.h),
              child: Column(
                children: [
                  Text(
                    item.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    textAlign: TextAlign.center,
                    style: AppTextStyles.bodySmall.copyWith(
                      color: const Color(0xFF111827),
                      fontSize: 12.sp,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  SizedBox(height: 3.h),
                  Text(
                    '${item.itemCount}+ Produk',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyles.caption.copyWith(
                      color: const Color(0xFF4B557A),
                      fontSize: 10.5.sp,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ServiceCategoryGrid extends StatelessWidget {
  final List<KategoriItem> items;
  final Future<void> Function(Offset startPosition, IconData icon) onTap;

  const _ServiceCategoryGrid({required this.items, required this.onTap});

  @override
  Widget build(BuildContext context) {
    if (items.isEmpty) {
      return const _EmptyCard(message: 'Kategori layanan belum tersedia.');
    }

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: items.length,
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 12.h,
        crossAxisSpacing: 12.w,
        childAspectRatio: 1.2,
      ),
      itemBuilder: (context, index) {
        final item = items[index];
        final icon = _categoryIcon(item.icon);
        return _ServiceCategoryCard(
          item: item,
          icon: icon,
          onTap: (position) => onTap(position, icon),
        );
      },
    );
  }
}

class _ServiceCategoryCard extends StatelessWidget {
  final KategoriItem item;
  final IconData icon;
  final ValueChanged<Offset> onTap;

  const _ServiceCategoryCard({
    required this.item,
    required this.icon,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final color = _parseColor(item.color);
    return GestureDetector(
      onTap: () {
        context.push(
          '/kategori/${item.id}?name=${Uri.encodeComponent(item.name)}&type=service&target=${Uri.encodeComponent(item.targetValue)}',
        );
      },
      child: Container(
        clipBehavior: Clip.hardEdge,
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12.r),
          border: Border.all(color: const Color(0xFFE1E5F2)),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF18214D).withValues(alpha: 0.05),
              blurRadius: 16,
              offset: const Offset(0, 9),
            ),
          ],
        ),
        child: Row(
          children: [
            SizedBox(
              width: 78.w,
              height: double.infinity,
              child: _CategoryVisual(
                item: item,
                icon: icon,
                color: color,
                radius: BorderRadius.horizontal(left: Radius.circular(12.r)),
              ),
            ),
            Expanded(
              child: Padding(
                padding: EdgeInsets.fromLTRB(11.w, 10.h, 10.w, 10.h),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      item.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: AppTextStyles.bodyMedium.copyWith(
                        color: const Color(0xFF111827),
                        fontSize: 13.sp,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    SizedBox(height: 4.h),
                    Text(
                      item.description.isEmpty
                          ? '${item.itemCount}+ Layanan'
                          : item.description,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: AppTextStyles.caption.copyWith(
                        color: const Color(0xFF4B557A),
                        fontSize: 10.5.sp,
                        height: 1.35,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _CategoryVisual extends StatelessWidget {
  final KategoriItem item;
  final IconData icon;
  final Color color;
  final BorderRadius radius;

  const _CategoryVisual({
    required this.item,
    required this.icon,
    required this.color,
    required this.radius,
  });

  @override
  Widget build(BuildContext context) {
    final imageUrl = AppConstants.publicAssetUrl(item.imagePath);
    return ClipRRect(
      borderRadius: radius,
      child: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              color.withValues(alpha: 0.1),
              AppColors.softPurple.withValues(alpha: 0.34),
            ],
          ),
        ),
        child: Stack(
          alignment: Alignment.center,
          children: [
            Positioned(
              right: -12.w,
              bottom: -12.h,
              child: Icon(
                Icons.pets_rounded,
                color: Colors.white.withValues(alpha: 0.55),
                size: 58.sp,
              ),
            ),
            if (imageUrl.isNotEmpty)
              CachedNetworkImage(
                imageUrl: imageUrl,
                fit: BoxFit.cover,
                width: double.infinity,
                height: double.infinity,
                errorWidget: (_, __, ___) =>
                    _IconBadge(icon: icon, color: color),
              )
            else
              _IconBadge(icon: icon, color: color),
          ],
        ),
      ),
    );
  }
}

class _IconBadge extends StatelessWidget {
  final IconData icon;
  final Color color;

  const _IconBadge({required this.icon, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 48.w,
      height: 48.w,
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.88),
        shape: BoxShape.circle,
        boxShadow: [
          BoxShadow(
            color: color.withValues(alpha: 0.12),
            blurRadius: 16,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Icon(icon, color: color, size: 27.sp),
    );
  }
}

class _ErrorCard extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;

  const _ErrorCard({required this.message, required this.onRetry});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(18.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16.r),
        border: Border.all(color: const Color(0xFFFFD5D5)),
      ),
      child: Column(
        children: [
          Icon(Icons.wifi_off_rounded, color: AppColors.error, size: 34.sp),
          SizedBox(height: 10.h),
          Text(
            message,
            textAlign: TextAlign.center,
            style: AppTextStyles.bodyMedium.copyWith(
              color: const Color(0xFF172055),
            ),
          ),
          SizedBox(height: 14.h),
          TextButton(onPressed: onRetry, child: const Text('Coba Lagi')),
        ],
      ),
    );
  }
}

class _EmptyCard extends StatelessWidget {
  final String message;

  const _EmptyCard({required this.message});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(18.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
      ),
      child: Text(
        message,
        textAlign: TextAlign.center,
        style: AppTextStyles.bodySmall.copyWith(color: const Color(0xFF66709A)),
      ),
    );
  }
}

class _CategoryGridSkeleton extends StatelessWidget {
  const _CategoryGridSkeleton();

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: 6,
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 3,
        mainAxisSpacing: 12.h,
        crossAxisSpacing: 12.w,
        childAspectRatio: 0.76,
      ),
      itemBuilder: (_, __) => const _SkeletonBox(),
    );
  }
}

class _ServiceGridSkeleton extends StatelessWidget {
  const _ServiceGridSkeleton();

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: 4,
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 12.h,
        crossAxisSpacing: 12.w,
        childAspectRatio: 1.2,
      ),
      itemBuilder: (_, __) => const _SkeletonBox(),
    );
  }
}

class _SkeletonBox extends StatelessWidget {
  const _SkeletonBox();

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFFEFEAFB),
        borderRadius: BorderRadius.circular(12.r),
      ),
    );
  }
}

Color _parseColor(String value) {
  final normalized = value.replaceFirst('#', '');
  final parsed = int.tryParse('FF$normalized', radix: 16);
  return Color(parsed ?? 0xFF642CFF);
}

IconData _categoryIcon(String key) {
  switch (key) {
    case 'bowl':
      return Icons.rice_bowl_rounded;
    case 'litter':
      return Icons.inventory_2_outlined;
    case 'spray':
      return Icons.spa_rounded;
    case 'collar':
      return Icons.pets_rounded;
    case 'medicine':
      return Icons.medication_liquid_rounded;
    case 'scissors':
      return Icons.content_cut_rounded;
    case 'stethoscope':
      return Icons.health_and_safety_rounded;
    case 'sparkles':
      return Icons.auto_awesome_rounded;
    case 'home':
      return Icons.home_work_rounded;
    default:
      return Icons.category_rounded;
  }
}
