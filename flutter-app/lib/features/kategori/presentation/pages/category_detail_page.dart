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
import 'package:pawcare/features/kategori/domain/entities/kategori.dart';
import 'package:pawcare/features/kategori/presentation/bloc/kategori_bloc.dart';
import 'package:pawcare/features/keranjang/presentation/bloc/keranjang_bloc.dart';
import 'package:pawcare/features/keranjang/domain/entities/keranjang.dart';

class CategoryDetailPage extends StatefulWidget {
  final String categoryId;
  final String categoryName;
  final String categoryType;
  final String targetValue;

  const CategoryDetailPage({
    required this.categoryId,
    required this.categoryName,
    required this.categoryType,
    required this.targetValue,
    super.key,
  });

  @override
  State<CategoryDetailPage> createState() => _CategoryDetailPageState();
}

class _CategoryDetailPageState extends State<CategoryDetailPage>
    with SingleTickerProviderStateMixin {
  late final AnimationController _flyController;
  final _searchController = TextEditingController();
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
    _searchController.dispose();
    super.dispose();
  }

  void _load(BuildContext context, {String? search, bool searched = false}) {
    final event = searched
        ? CategoryDetailSearched(
            categoryId: widget.categoryId,
            categoryName: widget.categoryName,
            categoryType: widget.categoryType,
            targetValue: _effectiveTargetValue,
            search: search,
          )
        : CategoryDetailRequested(
            categoryId: widget.categoryId,
            categoryName: widget.categoryName,
            categoryType: widget.categoryType,
            targetValue: _effectiveTargetValue,
            search: search,
          );
    context.read<KategoriBloc>().add(event);
  }

  String get _effectiveTargetValue => widget.targetValue.trim().isEmpty
      ? widget.categoryName
      : widget.targetValue;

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
          create: (_) => getIt<KategoriBloc>()
            ..add(
              CategoryDetailRequested(
                categoryId: widget.categoryId,
                categoryName: widget.categoryName,
                categoryType: widget.categoryType,
                targetValue: _effectiveTargetValue,
              ),
            ),
        ),
        BlocProvider(
          create: (_) =>
              getIt<KeranjangBloc>()..add(const KeranjangRequested()),
        ),
      ],
      child: BlocListener<KeranjangBloc, KeranjangState>(
        listener: (context, state) {
          if (state is KeranjangError) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(state.message)),
            );
          }
        },
        child: Scaffold(
          backgroundColor: Colors.white,
          body: SafeArea(
            bottom: false,
            child: ColoredBox(
              color: const Color(0xFFFBFAFF),
              child: BlocBuilder<KategoriBloc, KategoriState>(
                builder: (context, state) {
                  final isLoading = state is CategoryDetailLoading ||
                      state is KategoriInitial ||
                      state is KategoriLoading;
                  final data = state is CategoryDetailLoaded
                      ? state.data
                      : CategoryDetailData.empty(
                          categoryId: widget.categoryId,
                          categoryName: widget.categoryName,
                          categoryType: widget.categoryType,
                        );

                  return Column(
                    children: [
                      BlocBuilder<KeranjangBloc, KeranjangState>(
                        builder: (context, cartState) {
                          return _CategoryDetailHeader(
                            categoryName: widget.categoryName,
                            cartCount: cartState.keranjang.totalItems,
                          );
                        },
                      ),
                      Expanded(
                        child: RefreshIndicator(
                          color: AppColors.primaryPurple,
                          onRefresh: () async => _load(context),
                          child: CustomScrollView(
                            physics: const AlwaysScrollableScrollPhysics(),
                            slivers: [
                              SliverToBoxAdapter(
                                child: Padding(
                                  padding:
                                      EdgeInsets.fromLTRB(18.w, 18.h, 18.w, 0),
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      _SearchBox(
                                        controller: _searchController,
                                        hintText: widget.categoryType ==
                                                'product'
                                            ? 'Cari produk ${widget.categoryName.toLowerCase()}...'
                                            : 'Cari layanan ${widget.categoryName.toLowerCase()}...',
                                        onSubmitted: (value) => _load(
                                          context,
                                          search: value,
                                          searched: true,
                                        ),
                                      ),
                                      SizedBox(height: 18.h),
                                      _ResultSummary(
                                        title: widget.categoryName,
                                        total: widget.categoryType == 'product'
                                            ? data.products.length
                                            : data.services.length,
                                        type: widget.categoryType,
                                      ),
                                      SizedBox(height: 20.h),
                                      if (state is CategoryDetailError)
                                        _ErrorCard(
                                          message: state.message,
                                          onRetry: () => _load(context),
                                        ),
                                    ],
                                  ),
                                ),
                              ),
                              if (state is! CategoryDetailError)
                                SliverPadding(
                                  padding:
                                      EdgeInsets.symmetric(horizontal: 18.w),
                                  sliver: isLoading
                                      ? _LoadingGrid(type: widget.categoryType)
                                      : widget.categoryType == 'product'
                                          ? _ProductGrid(
                                              products: data.products,
                                              onAddToCart:
                                                  (productId, position) async {
                                                context
                                                    .read<KeranjangBloc>()
                                                    .add(
                                                      KeranjangItemAdded(
                                                          productId),
                                                    );
                                                await _runFlyToCart(
                                                  position,
                                                  Icons.shopping_bag_rounded,
                                                );
                                              },
                                            )
                                          : _ServiceList(
                                              services: data.services,
                                              onBookService: (serviceId) =>
                                                  context.push(
                                                '${RouteNames.bookingLayanan}?serviceId=$serviceId',
                                              ),
                                            ),
                                ),
                              SliverToBoxAdapter(child: SizedBox(height: 24.h)),
                            ],
                          ),
                        ),
                      ),
                    ],
                  );
                },
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _CategoryDetailHeader extends StatelessWidget {
  final String categoryName;
  final int cartCount;

  const _CategoryDetailHeader({
    required this.categoryName,
    required this.cartCount,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.fromLTRB(18.w, 18.h, 18.w, 18.h),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF18214D).withValues(alpha: 0.04),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: [
          IconButton(
            onPressed: () => context.pop(),
            icon: Icon(
              Icons.arrow_back_rounded,
              color: AppColors.primaryPurple,
              size: 28.sp,
            ),
            padding: EdgeInsets.zero,
            constraints: BoxConstraints.tight(Size(40.w, 40.w)),
          ),
          Expanded(
            child: Text(
              categoryName,
              textAlign: TextAlign.center,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: AppTextStyles.h3.copyWith(
                fontSize: 20.sp,
                fontWeight: FontWeight.w800,
                color: const Color(0xFF111827),
              ),
            ),
          ),
          Stack(
            clipBehavior: Clip.none,
            children: [
              SizedBox(
                width: 40.w,
                height: 40.w,
                child: Icon(
                  Icons.shopping_cart_outlined,
                  color: const Color(0xFF172055),
                  size: 28.sp,
                ),
              ),
              if (cartCount > 0)
                Positioned(
                  top: -4.h,
                  right: -2.w,
                  child: Container(
                    width: 20.w,
                    height: 20.w,
                    alignment: Alignment.center,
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
        ],
      ),
    );
  }
}

class _SearchBox extends StatelessWidget {
  final TextEditingController controller;
  final String hintText;
  final ValueChanged<String> onSubmitted;

  const _SearchBox({
    required this.controller,
    required this.hintText,
    required this.onSubmitted,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 52.h,
      child: Row(
        children: [
          SizedBox(width: 8.w),
          Icon(Icons.search_rounded,
              color: const Color(0xFF66709A), size: 22.sp),
          SizedBox(width: 10.w),
          Expanded(
            child: TextField(
              controller: controller,
              textInputAction: TextInputAction.search,
              onSubmitted: onSubmitted,
              decoration: InputDecoration(
                hintText: hintText,
                hintStyle: AppTextStyles.bodyMedium.copyWith(
                  color: const Color(0xFF9AA1BD),
                  fontSize: 14.sp,
                ),
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                // give vertical padding so field doesn't appear tiny when focused
                contentPadding: EdgeInsets.symmetric(vertical: 12.h),
              ),
            ),
          ),
          IconButton(
            onPressed: () => onSubmitted(controller.text),
            icon: Icon(
              Icons.tune_rounded,
              color: AppColors.primaryPurple,
              size: 22.sp,
            ),
          ),
        ],
      ),
    );
  }
}

class _ResultSummary extends StatelessWidget {
  final String title;
  final int total;
  final String type;

  const _ResultSummary({
    required this.title,
    required this.total,
    required this.type,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text(
            type == 'product' ? 'Produk $title' : 'Layanan $title',
            style: AppTextStyles.h4.copyWith(
              color: const Color(0xFF111827),
              fontSize: 18.sp,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
        Container(
          padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 7.h),
          decoration: BoxDecoration(
            color: AppColors.softPurple.withValues(alpha: 0.75),
            borderRadius: BorderRadius.circular(99),
          ),
          child: Text(
            '$total data',
            style: AppTextStyles.caption.copyWith(
              color: AppColors.primaryPurple,
              fontSize: 11.sp,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
      ],
    );
  }
}

class _ProductGrid extends StatelessWidget {
  final List<CategoryProduct> products;
  final Future<void> Function(String productId, Offset startPosition)
      onAddToCart;

  const _ProductGrid({required this.products, required this.onAddToCart});

  @override
  Widget build(BuildContext context) {
    if (products.isEmpty) {
      return const SliverToBoxAdapter(
        child: _EmptyCard(message: 'Produk kategori ini belum tersedia.'),
      );
    }

    return SliverGrid(
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 14.h,
        crossAxisSpacing: 12.w,
        childAspectRatio: 0.68,
      ),
      delegate: SliverChildBuilderDelegate(
        (context, index) => _ProductCard(
          product: products[index],
          onAddToCart: onAddToCart,
        ),
        childCount: products.length,
      ),
    );
  }
}

class _ProductCard extends StatelessWidget {
  final CategoryProduct product;
  final Future<void> Function(String productId, Offset startPosition)
      onAddToCart;

  const _ProductCard({required this.product, required this.onAddToCart});

  @override
  Widget build(BuildContext context) {
    final imageUrl = AppConstants.publicAssetUrl(product.imagePath);
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF18214D).withValues(alpha: 0.06),
            blurRadius: 16,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            flex: 6,
            child: ClipRRect(
              borderRadius: BorderRadius.vertical(top: Radius.circular(14.r)),
              child: Container(
                width: double.infinity,
                color: const Color(0xFFF5F3FF),
                child: imageUrl.isNotEmpty
                    ? CachedNetworkImage(
                        imageUrl: imageUrl,
                        fit: BoxFit.cover,
                        errorWidget: (_, __, ___) => _ImageFallback(
                          icon: Icons.shopping_bag_rounded,
                          size: 58.sp,
                        ),
                      )
                    : _ImageFallback(
                        icon: Icons.shopping_bag_rounded,
                        size: 58.sp,
                      ),
              ),
            ),
          ),
          Expanded(
            flex: 5,
            child: Padding(
              padding: EdgeInsets.all(10.w),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    product.name,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyles.bodySmall.copyWith(
                      color: const Color(0xFF111827),
                      fontSize: 13.sp,
                      fontWeight: FontWeight.w800,
                      height: 1.25,
                    ),
                  ),
                  SizedBox(height: 5.h),
                  Text(
                    'Stok: ${product.stock} ${product.unit}',
                    style: AppTextStyles.caption.copyWith(
                      color: const Color(0xFF66709A),
                      fontSize: 10.5.sp,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const Spacer(),
                  BlocBuilder<KeranjangBloc, KeranjangState>(
                    builder: (context, cartState) {
                      final cart = cartState.keranjang;
                      KeranjangItem? existing;
                      try {
                        existing = cart.items
                            .firstWhere((it) => it.productId == product.id);
                      } catch (_) {
                        existing = null;
                      }

                      if (existing != null) {
                        // show qty controls when product already in cart
                        return Row(
                          children: [
                            Expanded(
                              child: Text(
                                _currency(product.price),
                                style: AppTextStyles.bodyMedium.copyWith(
                                  color: AppColors.primaryPurple,
                                  fontSize: 14.sp,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                            ),
                            Container(
                              height: 30.h,
                              decoration: BoxDecoration(
                                color: Colors.white,
                                borderRadius: BorderRadius.circular(9.r),
                                border:
                                    Border.all(color: const Color(0xFFD8DDEF)),
                              ),
                              child: Row(
                                children: [
                                  InkWell(
                                    onTap: existing.qty <= 1
                                        ? null
                                        : () =>
                                            context.read<KeranjangBloc>().add(
                                                  KeranjangItemQtyChanged(
                                                      productId: product.id,
                                                      qty: existing!.qty - 1),
                                                ),
                                    child: SizedBox(
                                      width: 28.w,
                                      child: Icon(Icons.remove_rounded,
                                          size: 16.sp,
                                          color: existing.qty <= 1
                                              ? const Color(0xFFB6BCD2)
                                              : const Color(0xFF172055)),
                                    ),
                                  ),
                                  SizedBox(
                                    width: 26.w,
                                    child: Text(
                                      '${existing.qty}',
                                      textAlign: TextAlign.center,
                                      style: AppTextStyles.bodySmall.copyWith(
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                  ),
                                  InkWell(
                                    onTap: existing.qty >= product.stock
                                        ? null
                                        : () =>
                                            context.read<KeranjangBloc>().add(
                                                  KeranjangItemQtyChanged(
                                                      productId: product.id,
                                                      qty: existing!.qty + 1),
                                                ),
                                    child: SizedBox(
                                      width: 28.w,
                                      child: Icon(Icons.add_rounded,
                                          size: 16.sp,
                                          color: existing.qty >= product.stock
                                              ? const Color(0xFFB6BCD2)
                                              : const Color(0xFF172055)),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        );
                      }

                      return Row(
                        children: [
                          Expanded(
                            child: Text(
                              _currency(product.price),
                              style: AppTextStyles.bodyMedium.copyWith(
                                color: AppColors.primaryPurple,
                                fontSize: 14.sp,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                          ),
                          GestureDetector(
                            onTapUp: (details) =>
                                onAddToCart(product.id, details.globalPosition),
                            child: Container(
                              width: 32.w,
                              height: 32.w,
                              decoration: BoxDecoration(
                                color: AppColors.primaryPurple,
                                borderRadius: BorderRadius.circular(10.r),
                              ),
                              child: Icon(Icons.add_rounded,
                                  color: Colors.white, size: 20.sp),
                            ),
                          ),
                        ],
                      );
                    },
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ServiceList extends StatelessWidget {
  final List<CategoryService> services;
  final void Function(String serviceId) onBookService;

  const _ServiceList({required this.services, required this.onBookService});

  @override
  Widget build(BuildContext context) {
    if (services.isEmpty) {
      return const SliverToBoxAdapter(
        child: _EmptyCard(message: 'Layanan kategori ini belum tersedia.'),
      );
    }

    return SliverList(
      delegate: SliverChildBuilderDelegate(
        (context, index) => Padding(
          padding: EdgeInsets.only(bottom: 14.h),
          child: _ServiceCard(
            service: services[index],
            onBookService: onBookService,
          ),
        ),
        childCount: services.length,
      ),
    );
  }
}

class _ServiceCard extends StatelessWidget {
  final CategoryService service;
  final void Function(String serviceId) onBookService;

  const _ServiceCard({required this.service, required this.onBookService});

  @override
  Widget build(BuildContext context) {
    final imageUrl = AppConstants.publicAssetUrl(service.imagePath);
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF18214D).withValues(alpha: 0.06),
            blurRadius: 16,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Row(
        children: [
          ClipRRect(
            borderRadius: BorderRadius.horizontal(left: Radius.circular(14.r)),
            child: Container(
              width: 110.w,
              height: 130.h,
              color: const Color(0xFFF5F3FF),
              child: imageUrl.isNotEmpty
                  ? CachedNetworkImage(
                      imageUrl: imageUrl,
                      fit: BoxFit.cover,
                      errorWidget: (_, __, ___) => _ImageFallback(
                        icon: Icons.content_cut_rounded,
                        size: 46.sp,
                      ),
                    )
                  : _ImageFallback(
                      icon: Icons.content_cut_rounded,
                      size: 46.sp,
                    ),
            ),
          ),
          Expanded(
            child: Padding(
              padding: EdgeInsets.all(12.w),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    service.name,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyles.bodyMedium.copyWith(
                      color: const Color(0xFF111827),
                      fontSize: 14.sp,
                      fontWeight: FontWeight.w800,
                      height: 1.3,
                    ),
                  ),
                  SizedBox(height: 5.h),
                  Text(
                    service.description.isEmpty
                        ? 'Layanan PawCare'
                        : service.description,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyles.caption.copyWith(
                      color: const Color(0xFF66709A),
                      fontSize: 11.sp,
                      height: 1.3,
                    ),
                  ),
                  SizedBox(height: 8.h),
                  Row(
                    children: [
                      Icon(Icons.access_time_rounded,
                          color: const Color(0xFF9AA1BD), size: 13.sp),
                      SizedBox(width: 4.w),
                      Text(
                        '${service.durationMinutes} menit',
                        style: AppTextStyles.caption.copyWith(
                          color: const Color(0xFF4B557A),
                          fontSize: 10.sp,
                        ),
                      ),
                    ],
                  ),
                  SizedBox(height: 10.h),
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          'Mulai ${_currency(service.startingPrice)}',
                          style: AppTextStyles.bodyMedium.copyWith(
                            color: AppColors.primaryPurple,
                            fontSize: 14.sp,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                      GestureDetector(
                        onTap: () => onBookService(service.id),
                        child: Container(
                          padding: EdgeInsets.symmetric(
                              horizontal: 14.w, vertical: 8.h),
                          decoration: BoxDecoration(
                            color: AppColors.primaryPurple,
                            borderRadius: BorderRadius.circular(9.r),
                          ),
                          child: Text(
                            'Booking',
                            style: AppTextStyles.bodySmall.copyWith(
                              color: Colors.white,
                              fontSize: 12.sp,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _LoadingGrid extends StatelessWidget {
  final String type;

  const _LoadingGrid({required this.type});

  @override
  Widget build(BuildContext context) {
    if (type == 'service') {
      return SliverList(
        delegate: SliverChildBuilderDelegate(
          (_, __) => Padding(
            padding: EdgeInsets.only(bottom: 14.h),
            child: const _SkeletonCard(height: 130),
          ),
          childCount: 4,
        ),
      );
    }

    return SliverGrid(
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 14.h,
        crossAxisSpacing: 12.w,
        childAspectRatio: 0.68,
      ),
      delegate: SliverChildBuilderDelegate(
        (_, __) => const _SkeletonCard(height: 220),
        childCount: 6,
      ),
    );
  }
}

class _SkeletonCard extends StatelessWidget {
  final double height;

  const _SkeletonCard({required this.height});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: height.h,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
      ),
      child: Center(
        child: CircularProgressIndicator(
          strokeWidth: 2.2,
          color: AppColors.primaryPurple.withValues(alpha: 0.75),
        ),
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
      padding: EdgeInsets.symmetric(horizontal: 18.w, vertical: 32.h),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
      ),
      child: Column(
        children: [
          Icon(
            Icons.inventory_2_outlined,
            color: AppColors.primaryPurple.withValues(alpha: 0.38),
            size: 42.sp,
          ),
          SizedBox(height: 10.h),
          Text(
            message,
            textAlign: TextAlign.center,
            style: AppTextStyles.bodyMedium.copyWith(
              color: const Color(0xFF66709A),
              fontSize: 13.sp,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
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
      padding: EdgeInsets.all(16.w),
      decoration: BoxDecoration(
        color: const Color(0xFFFFF1F3),
        borderRadius: BorderRadius.circular(16.r),
      ),
      child: Column(
        children: [
          Text(
            message,
            textAlign: TextAlign.center,
            style: AppTextStyles.bodySmall.copyWith(
              color: const Color(0xFFFF2E63),
              fontSize: 12.sp,
              fontWeight: FontWeight.w700,
            ),
          ),
          SizedBox(height: 10.h),
          TextButton(onPressed: onRetry, child: const Text('Coba lagi')),
        ],
      ),
    );
  }
}

class _ImageFallback extends StatelessWidget {
  final IconData icon;
  final double size;

  const _ImageFallback({required this.icon, required this.size});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Icon(
        icon,
        size: size,
        color: AppColors.primaryPurple.withValues(alpha: 0.25),
      ),
    );
  }
}

String _currency(int value) {
  return 'Rp ${value.toString().replaceAllMapped(
        RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
        (match) => '${match[1]}.',
      )}';
}
