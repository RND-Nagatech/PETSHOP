import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:intl/intl.dart';
import 'package:pawcare/core/constants/app_constants.dart';
import 'package:pawcare/core/constants/asset_constants.dart';
import 'package:pawcare/core/injector.dart';
import 'package:pawcare/core/services/storage_service.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';
import 'package:pawcare/features/kategori/presentation/pages/kategori_page.dart';
import 'package:pawcare/features/home/domain/entities/home.dart';
import 'package:pawcare/features/home/presentation/bloc/home_bloc.dart';
import 'package:pawcare/features/home/presentation/widgets/bottom_navigation/pawcare_bottom_navigation.dart';
import 'package:pawcare/features/keranjang/presentation/bloc/keranjang_bloc.dart';
import 'package:pawcare/features/keranjang/presentation/pages/keranjang_page.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage>
    with SingleTickerProviderStateMixin {
  String _displayName = 'Sarah';
  int _currentIndex = 0;
  late final AnimationController _flyController;
  OverlayEntry? _flyEntry;

  @override
  void initState() {
    super.initState();
    _flyController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 720),
    );
    _loadUserName();
  }

  @override
  void dispose() {
    _flyEntry?.remove();
    _flyController.dispose();
    super.dispose();
  }

  Future<void> _loadUserName() async {
    final user = await getIt<StorageService>().getUserData();
    final name =
        '${user?['name'] ?? user?['fullName'] ?? user?['username'] ?? ''}'
            .trim();
    if (!mounted || name.isEmpty) return;
    setState(() => _displayName = name.split(' ').first);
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
    return MultiBlocProvider(
      providers: [
        BlocProvider(
          create: (_) => getIt<HomeBloc>()..add(const HomeRequested()),
        ),
        BlocProvider(
          create: (_) =>
              getIt<KeranjangBloc>()..add(const KeranjangRequested()),
        ),
      ],
      child: Scaffold(
        backgroundColor: const Color(0xFFFBFAFF),
        bottomNavigationBar: BlocBuilder<KeranjangBloc, KeranjangState>(
          builder: (context, cartState) {
            return PawCareBottomNavigation(
              currentIndex: _currentIndex,
              cartCount: cartState.keranjang.totalItems,
              onTap: (index) {
                if (index == 0 || index == 1 || index == 2) {
                  setState(() => _currentIndex = index);
                }
              },
            );
          },
        ),
        body: SafeArea(
          bottom: false,
          child: BlocBuilder<HomeBloc, HomeState>(
            builder: (context, state) {
              final isLoading = state is HomeLoading || state is HomeInitial;
              final data =
                  state is HomeLoaded ? state.data : const HomeData.empty();

              // Home tab content (index 0)
              final homeContent = RefreshIndicator(
                color: AppColors.primaryPurple,
                onRefresh: () async {
                  context.read<HomeBloc>().add(const HomeRefreshed());
                },
                child: CustomScrollView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  slivers: [
                    SliverToBoxAdapter(
                      child: Padding(
                        padding: EdgeInsets.fromLTRB(24.w, 22.h, 24.w, 16.h),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _HomeHeader(displayName: _displayName),
                            SizedBox(height: 22.h),
                            const _SearchBar(),
                            SizedBox(height: 18.h),
                            if (state is HomeError)
                              _ErrorCard(
                                message: state.message,
                                onRetry: () => context
                                    .read<HomeBloc>()
                                    .add(const HomeRequested()),
                              )
                            else ...[
                              _PromoBannerSection(
                                banners: data.banners,
                                isLoading: isLoading,
                              ),
                              SizedBox(height: 18.h),
                              _CategorySection(
                                categories: data.categories,
                                isLoading: isLoading,
                              ),
                              SizedBox(height: 24.h),
                              _SectionHeader(
                                title: 'Rekomendasi Untukmu',
                                onSeeAll: () =>
                                    setState(() => _currentIndex = 1),
                              ),
                              SizedBox(height: 12.h),
                              _RecommendedProducts(
                                products: data.recommendedProducts,
                                isLoading: isLoading,
                                onAddToCart: (productId, position) async {
                                  context
                                      .read<KeranjangBloc>()
                                      .add(KeranjangItemAdded(productId));
                                  await _runFlyToCart(
                                    position,
                                    Icons.shopping_bag_rounded,
                                  );
                                },
                              ),
                              SizedBox(height: 24.h),
                              _SectionHeader(
                                title: 'Layanan Populer',
                                onSeeAll: () =>
                                    setState(() => _currentIndex = 1),
                              ),
                              SizedBox(height: 12.h),
                              _PopularServices(
                                services: data.popularServices,
                                isLoading: isLoading,
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                    SliverToBoxAdapter(child: SizedBox(height: 18.h)),
                  ],
                ),
              );

              final categoryContent = KategoriPage(
                key: const ValueKey('kategori-tab'),
                embedded: true,
                onBack: () => setState(() => _currentIndex = 0),
              );
              const cartContent = KeranjangPage(
                key: ValueKey('cart-tab'),
                embedded: true,
              );

              return AnimatedSwitcher(
                duration: const Duration(milliseconds: 240),
                switchInCurve: Curves.easeOutCubic,
                switchOutCurve: Curves.easeInCubic,
                child: _currentIndex == 1
                    ? categoryContent
                    : _currentIndex == 2
                        ? cartContent
                        : KeyedSubtree(
                            key: const ValueKey('home-tab'),
                            child: homeContent,
                          ),
              );
            },
          ),
        ),
      ),
    );
  }
}

class _HomeHeader extends StatelessWidget {
  final String displayName;

  const _HomeHeader({required this.displayName});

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
                'Halo, $displayName! 👋',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: AppTextStyles.h4.copyWith(
                  color: const Color(0xFF111827),
                  fontSize: 21.sp,
                  fontWeight: FontWeight.w800,
                  letterSpacing: -0.4,
                ),
              ),
              SizedBox(height: 4.h),
              Text(
                'Yuk, beri yang terbaik untuk\nhewan kesayanganmu 🐾',
                style: AppTextStyles.bodySmall.copyWith(
                  color: const Color(0xFF27345F),
                  fontSize: 13.sp,
                  height: 1.55,
                ),
              ),
            ],
          ),
        ),
        Stack(
          clipBehavior: Clip.none,
          children: [
            Container(
              width: 44.w,
              height: 44.w,
              decoration: BoxDecoration(
                color: AppColors.softPurple.withValues(alpha: 0.75),
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.notifications_none_rounded,
                color: AppColors.primaryPurple,
                size: 24.sp,
              ),
            ),
            Positioned(
              top: -3.h,
              right: -2.w,
              child: Container(
                width: 20.w,
                height: 20.w,
                alignment: Alignment.center,
                decoration: const BoxDecoration(
                  color: Color(0xFFFF2E63),
                  shape: BoxShape.circle,
                ),
                child: Text(
                  '3',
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
      ],
    );
  }
}

class _SearchBar extends StatelessWidget {
  const _SearchBar();

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 52.h,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(10.r),
        border: Border.all(color: const Color(0xFFD6DAEA)),
      ),
      child: Row(
        children: [
          SizedBox(width: 16.w),
          Icon(Icons.search_rounded,
              size: 24.sp, color: const Color(0xFF66709A)),
          SizedBox(width: 12.w),
          Expanded(
            child: Text(
              'Cari produk, layanan, atau kategori...',
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: AppTextStyles.bodySmall.copyWith(
                color: const Color(0xFF8B93B0),
                fontSize: 12.2.sp,
              ),
            ),
          ),
          Container(
            width: 1,
            height: 26.h,
            color: const Color(0xFFE2E5F0),
          ),
          SizedBox(width: 13.w),
          Icon(Icons.tune_rounded, size: 22.sp, color: const Color(0xFF27345F)),
          SizedBox(width: 14.w),
        ],
      ),
    );
  }
}

class _PromoBannerSection extends StatefulWidget {
  final List<HomeBanner> banners;
  final bool isLoading;

  const _PromoBannerSection({required this.banners, required this.isLoading});

  @override
  State<_PromoBannerSection> createState() => _PromoBannerSectionState();
}

class _PromoBannerSectionState extends State<_PromoBannerSection> {
  final _controller = PageController(viewportFraction: 0.94);
  int _activeIndex = 0;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final banners = widget.banners;

    if (!widget.isLoading && banners.isEmpty) {
      return const SizedBox.shrink();
    }

    return Column(
      children: [
        SizedBox(
          height: 170.h,
          child: PageView.builder(
            controller: _controller,
            onPageChanged: (index) => setState(() => _activeIndex = index),
            itemCount: widget.isLoading ? 1 : banners.length,
            itemBuilder: (context, index) {
              return Padding(
                padding: EdgeInsets.only(right: 12.w),
                child: widget.isLoading
                    ? const _BannerSkeleton()
                    : _PromoBanner(banner: banners[index]),
              );
            },
          ),
        ),
        SizedBox(height: 10.h),
        if (!widget.isLoading && banners.length > 1)
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: List.generate(
              banners.length > 4 ? 4 : banners.length,
              (index) => AnimatedContainer(
                duration: AppConstants.shortAnimationDuration,
                width: index == _activeIndex ? 22.w : 7.w,
                height: 6.h,
                margin: EdgeInsets.symmetric(horizontal: 3.w),
                decoration: BoxDecoration(
                  color: index == _activeIndex
                      ? AppColors.primaryPurple
                      : const Color(0xFFD9D4EA),
                  borderRadius: BorderRadius.circular(99),
                ),
              ),
            ),
          ),
      ],
    );
  }
}

class _PromoBanner extends StatelessWidget {
  final HomeBanner banner;

  const _PromoBanner({required this.banner});

  @override
  Widget build(BuildContext context) {
    final imageUrl = AppConstants.publicAssetUrl(banner.imagePath);
    return Container(
      clipBehavior: Clip.hardEdge,
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF681FFF), Color(0xFF4A16E8)],
        ),
        borderRadius: BorderRadius.circular(10.r),
        boxShadow: [
          BoxShadow(
            color: AppColors.primaryPurple.withValues(alpha: 0.2),
            blurRadius: 24,
            offset: const Offset(0, 12),
          ),
        ],
      ),
      child: Stack(
        children: [
          Positioned(
            right: -8.w,
            bottom: -4.h,
            child: imageUrl.isEmpty
                ? Image.asset(
                    AssetConstants.loginPetHero,
                    width: 204.w,
                    height: 150.h,
                    fit: BoxFit.contain,
                  )
                : CachedNetworkImage(
                    imageUrl: imageUrl,
                    width: 214.w,
                    height: 170.h,
                    fit: BoxFit.cover,
                    errorWidget: (_, __, ___) => Image.asset(
                      AssetConstants.loginPetHero,
                      width: 204.w,
                      height: 150.h,
                      fit: BoxFit.contain,
                    ),
                  ),
          ),
          Positioned(
            right: 12.w,
            top: 12.h,
            child: Icon(
              Icons.pets_rounded,
              color: Colors.white.withValues(alpha: 0.18),
              size: 42.sp,
            ),
          ),
          Padding(
            padding: EdgeInsets.fromLTRB(18.w, 20.h, 150.w, 18.h),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  banner.title,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: AppTextStyles.h4.copyWith(
                    color: Colors.white,
                    fontSize: 20.sp,
                    height: 1.18,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                SizedBox(height: 8.h),
                Text(
                  banner.subtitle.isEmpty
                      ? 'Promo terbaik untuk hewan kesayanganmu'
                      : banner.subtitle,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: AppTextStyles.bodySmall.copyWith(
                    color: Colors.white,
                    fontSize: 12.2.sp,
                    height: 1.35,
                  ),
                ),
                const Spacer(),
                Container(
                  height: 38.h,
                  padding: EdgeInsets.symmetric(horizontal: 14.w),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(6.r),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Flexible(
                        child: Text(
                          banner.ctaText.isEmpty
                              ? 'Belanja Sekarang'
                              : banner.ctaText,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: AppTextStyles.buttonSmall.copyWith(
                            color: AppColors.primaryPurple,
                            fontSize: 11.5.sp,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                      SizedBox(width: 8.w),
                      Icon(Icons.arrow_forward_rounded,
                          size: 15.sp, color: AppColors.primaryPurple),
                    ],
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

class _CategorySection extends StatelessWidget {
  final List<HomeCategory> categories;
  final bool isLoading;

  const _CategorySection({required this.categories, required this.isLoading});

  @override
  Widget build(BuildContext context) {
    const fallback = [
      HomeCategory(
        id: 'food',
        name: 'Makanan',
        type: 'product',
        icon: 'bowl',
        color: '#642cff',
        targetType: 'product_category',
        targetValue: 'Makanan',
      ),
      HomeCategory(
        id: 'grooming',
        name: 'Grooming',
        type: 'service',
        icon: 'scissors',
        color: '#ef3f98',
        targetType: 'service_category',
        targetValue: 'grooming',
      ),
      HomeCategory(
        id: 'accessories',
        name: 'Aksesoris',
        type: 'product',
        icon: 'collar',
        color: '#f08a00',
        targetType: 'product_category',
        targetValue: 'Aksesoris',
      ),
      HomeCategory(
        id: 'supplement',
        name: 'Obat & Suplemen',
        type: 'product',
        icon: 'medicine',
        color: '#18a957',
        targetType: 'product_category',
        targetValue: 'Vitamin & Obat',
      ),
    ];
    final items = categories.isEmpty ? fallback : categories.take(4).toList();

    return Row(
      children: List.generate(items.length, (index) {
        final item = items[index];
        return Expanded(
          child: Padding(
            padding:
                EdgeInsets.only(right: index == items.length - 1 ? 0 : 12.w),
            child: isLoading
                ? const _CategorySkeleton()
                : _CategoryCard(item: item),
          ),
        );
      }),
    );
  }
}

class _CategoryCard extends StatelessWidget {
  final HomeCategory item;

  const _CategoryCard({required this.item});

  @override
  Widget build(BuildContext context) {
    final color = _parseColor(item.color);
    return Container(
      height: 84.h,
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.09),
        borderRadius: BorderRadius.circular(9.r),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(_categoryIcon(item.icon), color: color, size: 27.sp),
          SizedBox(height: 8.h),
          Text(
            item.name,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.center,
            style: AppTextStyles.caption.copyWith(
              color: color,
              fontSize: 10.6.sp,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  final VoidCallback onSeeAll;

  const _SectionHeader({required this.title, required this.onSeeAll});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text(
            title,
            style: AppTextStyles.h5.copyWith(
              fontSize: 17.sp,
              fontWeight: FontWeight.w800,
              letterSpacing: -0.2,
            ),
          ),
        ),
        InkWell(
          onTap: onSeeAll,
          borderRadius: BorderRadius.circular(99),
          child: Padding(
            padding: EdgeInsets.symmetric(horizontal: 4.w, vertical: 4.h),
            child: Row(
              children: [
                Text(
                  'Lihat Semua',
                  style: AppTextStyles.link.copyWith(fontSize: 11.2.sp),
                ),
                SizedBox(width: 4.w),
                Icon(Icons.chevron_right_rounded,
                    color: AppColors.primaryPurple, size: 18.sp),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _RecommendedProducts extends StatelessWidget {
  final List<HomeProduct> products;
  final bool isLoading;
  final Future<void> Function(String productId, Offset startPosition)
      onAddToCart;

  const _RecommendedProducts({
    required this.products,
    required this.isLoading,
    required this.onAddToCart,
  });

  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return Row(
        children: List.generate(3, (index) {
          return Expanded(
            child: Padding(
              padding: EdgeInsets.only(right: index == 2 ? 0 : 12.w),
              child: const _ProductSkeleton(),
            ),
          );
        }),
      );
    }

    if (products.isEmpty) {
      return const _EmptySection(message: 'Produk rekomendasi belum tersedia.');
    }

    final visible = products.take(6).toList();
    return SizedBox(
      height: 214.h,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: visible.length,
        separatorBuilder: (_, __) => SizedBox(width: 12.w),
        itemBuilder: (context, index) => _ProductCard(
          product: visible[index],
          onAddToCart: onAddToCart,
        ),
      ),
    );
  }
}

class _ProductCard extends StatelessWidget {
  final HomeProduct product;
  final Future<void> Function(String productId, Offset startPosition)
      onAddToCart;

  const _ProductCard({required this.product, required this.onAddToCart});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 126.w,
      padding: EdgeInsets.all(10.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(9.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF18214D).withValues(alpha: 0.05),
            blurRadius: 14,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(8.r),
              child: _NetworkOrPlaceholderImage(
                path: product.imagePath,
                width: double.infinity,
                height: double.infinity,
                icon: Icons.inventory_2_outlined,
              ),
            ),
          ),
          SizedBox(height: 10.h),
          Text(
            product.name,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: AppTextStyles.bodySmall.copyWith(
              color: const Color(0xFF172055),
              fontSize: 11.4.sp,
              height: 1.25,
              fontWeight: FontWeight.w600,
            ),
          ),
          SizedBox(height: 6.h),
          Row(
            children: [
              Expanded(
                child: Text(
                  _currency(product.price),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTextStyles.link.copyWith(
                    fontSize: 12.5.sp,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              GestureDetector(
                onTapUp: (details) =>
                    onAddToCart(product.id, details.globalPosition),
                child: Container(
                  width: 24.w,
                  height: 24.w,
                  decoration: const BoxDecoration(
                    color: AppColors.primaryPurple,
                    shape: BoxShape.circle,
                  ),
                  child:
                      Icon(Icons.add_rounded, color: Colors.white, size: 17.sp),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _PopularServices extends StatelessWidget {
  final List<HomeService> services;
  final bool isLoading;

  const _PopularServices({required this.services, required this.isLoading});

  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return SizedBox(
        height: 104.h,
        child: ListView.separated(
          scrollDirection: Axis.horizontal,
          itemCount: 2,
          separatorBuilder: (_, __) => SizedBox(width: 12.w),
          itemBuilder: (_, __) => const _ServiceSkeleton(),
        ),
      );
    }

    if (services.isEmpty) {
      return const _EmptySection(message: 'Layanan populer belum tersedia.');
    }

    final visible = services.take(6).toList();
    return SizedBox(
      height: 104.h,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: visible.length,
        separatorBuilder: (_, __) => SizedBox(width: 12.w),
        itemBuilder: (context, index) => _ServiceCard(service: visible[index]),
      ),
    );
  }
}

class _ServiceCard extends StatelessWidget {
  final HomeService service;

  const _ServiceCard({required this.service});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 174.w,
      padding: EdgeInsets.fromLTRB(14.w, 12.h, 8.w, 10.h),
      decoration: BoxDecoration(
        color: const Color(0xFFF5F2FF),
        borderRadius: BorderRadius.circular(9.r),
        border: Border.all(color: const Color(0xFFE1D8FF)),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  service.name.isEmpty ? 'Grooming' : service.name,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: AppTextStyles.bodyMedium.copyWith(
                    color: const Color(0xFF172055),
                    fontSize: 13.sp,
                    height: 1.25,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                SizedBox(height: 6.h),
                Text(
                  'Mulai ${_currency(service.startingPrice)}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTextStyles.caption.copyWith(
                    color: AppColors.primaryPurple,
                    fontSize: 10.8.sp,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
          ),
          SizedBox(width: 8.w),
          ClipRRect(
            borderRadius: BorderRadius.circular(8.r),
            child: _NetworkOrPlaceholderImage(
              path: service.imagePath,
              width: 58.w,
              height: 74.h,
              icon: Icons.content_cut_rounded,
            ),
          ),
        ],
      ),
    );
  }
}

class _NetworkOrPlaceholderImage extends StatelessWidget {
  final String path;
  final double width;
  final double height;
  final IconData icon;

  const _NetworkOrPlaceholderImage({
    required this.path,
    required this.width,
    required this.height,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    final url = AppConstants.publicAssetUrl(path);
    if (url.isEmpty) {
      return _ImagePlaceholder(width: width, height: height, icon: icon);
    }

    return CachedNetworkImage(
      imageUrl: url,
      width: width,
      height: height,
      fit: BoxFit.cover,
      placeholder: (_, __) =>
          _ImagePlaceholder(width: width, height: height, icon: icon),
      errorWidget: (_, __, ___) =>
          _ImagePlaceholder(width: width, height: height, icon: icon),
    );
  }
}

class _ImagePlaceholder extends StatelessWidget {
  final double width;
  final double height;
  final IconData icon;

  const _ImagePlaceholder(
      {required this.width, required this.height, required this.icon});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: width,
      height: height,
      color: const Color(0xFFF0EEFB),
      child: Icon(icon,
          color: AppColors.primaryPurple.withValues(alpha: 0.7), size: 28.sp),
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
            style: AppTextStyles.bodyMedium
                .copyWith(color: const Color(0xFF172055)),
          ),
          SizedBox(height: 14.h),
          TextButton(onPressed: onRetry, child: const Text('Coba Lagi')),
        ],
      ),
    );
  }
}

class _EmptySection extends StatelessWidget {
  final String message;

  const _EmptySection({required this.message});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.symmetric(horizontal: 18.w, vertical: 18.h),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12.r),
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

class _BannerSkeleton extends StatelessWidget {
  const _BannerSkeleton();

  @override
  Widget build(BuildContext context) => const _SkeletonBox(radius: 10);
}

class _CategorySkeleton extends StatelessWidget {
  const _CategorySkeleton();

  @override
  Widget build(BuildContext context) => const _SkeletonBox(radius: 9);
}

class _ProductSkeleton extends StatelessWidget {
  const _ProductSkeleton();

  @override
  Widget build(BuildContext context) =>
      SizedBox(height: 214.h, child: const _SkeletonBox(radius: 9));
}

class _ServiceSkeleton extends StatelessWidget {
  const _ServiceSkeleton();

  @override
  Widget build(BuildContext context) =>
      SizedBox(width: 174.w, child: const _SkeletonBox(radius: 9));
}

class _SkeletonBox extends StatelessWidget {
  final double radius;

  const _SkeletonBox({required this.radius});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFFEFEAFB),
        borderRadius: BorderRadius.circular(radius.r),
      ),
    );
  }
}

String _currency(int value) {
  return NumberFormat.currency(locale: 'id_ID', symbol: 'Rp ', decimalDigits: 0)
      .format(value);
}

Color _parseColor(String value) {
  final normalized = value.replaceFirst('#', '');
  final parsed = int.tryParse('FF$normalized', radix: 16);
  return Color(parsed ?? 0xFF5B2EFF);
}

IconData _categoryIcon(String key) {
  switch (key) {
    case 'bowl':
      return Icons.rice_bowl_rounded;
    case 'scissors':
      return Icons.content_cut_rounded;
    case 'collar':
      return Icons.pets_rounded;
    case 'medicine':
      return Icons.medication_liquid_rounded;
    default:
      return Icons.grid_view_rounded;
  }
}
