import 'dart:async';

import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'package:pawcare/core/constants/app_constants.dart';
import 'package:pawcare/core/injector.dart';
import 'package:pawcare/core/router/route_names.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';
import 'package:pawcare/features/home/presentation/widgets/bottom_navigation/pawcare_bottom_navigation.dart';
import 'package:pawcare/features/keranjang/presentation/bloc/keranjang_bloc.dart';
import 'package:pawcare/features/pesanan/domain/entities/pesanan.dart';
import 'package:pawcare/features/pesanan/presentation/bloc/pesanan_bloc.dart';

class PesananPage extends StatelessWidget {
  final bool embedded;
  final ValueChanged<int>? onBottomNavTap;

  const PesananPage({super.key, this.embedded = false, this.onBottomNavTap});

  @override
  Widget build(BuildContext context) {
    if (embedded) {
      return BlocProvider(
        create: (_) => getIt<PesananBloc>()..add(const PesananRequested()),
        child: const _PesananBody(),
      );
    }

    return MultiBlocProvider(
      providers: [
        BlocProvider(
          create: (_) => getIt<PesananBloc>()..add(const PesananRequested()),
        ),
        BlocProvider(
          create: (_) =>
              getIt<KeranjangBloc>()..add(const KeranjangRequested()),
        ),
      ],
      child: Scaffold(
        backgroundColor: Colors.white,
        body: const _PesananBody(),
        bottomNavigationBar: BlocBuilder<KeranjangBloc, KeranjangState>(
          builder: (context, state) {
            return PawCareBottomNavigation(
              currentIndex: 3,
              cartCount: state.keranjang.totalItems,
              onTap: onBottomNavTap ??
                  (index) {
                    if (index == 0) context.go(RouteNames.home);
                    if (index == 1) context.go(RouteNames.home);
                    if (index == 2) context.go(RouteNames.cart);
                    if (index == 4) context.go(RouteNames.home);
                  },
            );
          },
        ),
      ),
    );
  }
}

const Map<String, String> _pesananTabs = {
  'all': 'Semua',
  'menunggu_pembayaran': 'Menunggu Pembayaran',
  'diproses': 'Diproses',
  'dikirim': 'Dikirim',
  'selesai': 'Selesai',
  'dibatalkan': 'Dibatalkan',
};

class _PesananBody extends StatefulWidget {
  const _PesananBody();

  @override
  State<_PesananBody> createState() => _PesananBodyState();
}

class _PesananBodyState extends State<_PesananBody> {
  late final PageController _pageController;

  @override
  void initState() {
    super.initState();
    _pageController = PageController();
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  void _selectTab(BuildContext context, int index) {
    final status = _pesananTabs.keys.elementAt(index);
    context.read<PesananBloc>().add(PesananStatusChanged(status));
    _pageController.animateToPage(
      index,
      duration: const Duration(milliseconds: 240),
      curve: Curves.easeOutCubic,
    );
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      bottom: false,
      child: ColoredBox(
        color: const Color(0xFFFBFAFF),
        child: BlocConsumer<PesananBloc, PesananState>(
          listener: (context, state) {
            if (state.errorMessage.isNotEmpty) {
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text(state.errorMessage)),
              );
            }
            if (state.successMessage.isNotEmpty) {
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text(state.successMessage)),
              );
              Navigator.of(context).maybePop();
            }
          },
          builder: (context, state) {
            return Column(
              children: [
                Container(
                  decoration: BoxDecoration(
                    color: Colors.white,
                    boxShadow: [
                      BoxShadow(
                        color: const Color(0xFF18214D).withValues(alpha: 0.05),
                        blurRadius: 18,
                        offset: const Offset(0, 8),
                      ),
                    ],
                  ),
                  child: Column(
                    children: [
                      Padding(
                        padding: EdgeInsets.fromLTRB(18.w, 18.h, 18.w, 8.h),
                        child: const _Header(),
                      ),
                      _Tabs(
                        activeStatus: state.filterStatus,
                        onSelected: (index) => _selectTab(context, index),
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: PageView.builder(
                    controller: _pageController,
                    itemCount: _pesananTabs.length,
                    onPageChanged: (index) {
                      final status = _pesananTabs.keys.elementAt(index);
                      if (state.filterStatus != status) {
                        context
                            .read<PesananBloc>()
                            .add(PesananStatusChanged(status));
                      }
                    },
                    itemBuilder: (context, index) {
                      final status = _pesananTabs.keys.elementAt(index);
                      return _OrdersList(
                        key: PageStorageKey('pesanan-$status'),
                        state: state,
                      );
                    },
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

class _OrdersList extends StatelessWidget {
  final PesananState state;

  const _OrdersList({required this.state, super.key});

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      color: AppColors.primaryPurple,
      onRefresh: () async {
        context.read<PesananBloc>().add(const PesananRequested());
      },
      child: CustomScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        slivers: [
          if (state.status == PesananLoadStatus.loading)
            const SliverFillRemaining(
              hasScrollBody: false,
              child: Center(
                child: CircularProgressIndicator(
                  color: AppColors.primaryPurple,
                ),
              ),
            )
          else if (state.orders.isEmpty)
            const SliverFillRemaining(
              hasScrollBody: false,
              child: _EmptyOrders(),
            )
          else
            SliverPadding(
              padding: EdgeInsets.fromLTRB(18.w, 10.h, 18.w, 110.h),
              sliver: SliverList.separated(
                itemCount: state.orders.length,
                separatorBuilder: (_, __) => SizedBox(height: 12.h),
                itemBuilder: (context, index) =>
                    _OrderCard(order: state.orders[index]),
              ),
            ),
        ],
      ),
    );
  }
}

class _Header extends StatelessWidget {
  const _Header();

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Pesanan Saya',
                style: AppTextStyles.h3.copyWith(
                  color: const Color(0xFF111827),
                  fontSize: 25.sp,
                  fontWeight: FontWeight.w900,
                ),
              ),
              SizedBox(height: 6.h),
              Text(
                'Kelola dan lacak semua pesananmu di sini 💜',
                style: AppTextStyles.bodySmall.copyWith(
                  color: const Color(0xFF4B557A),
                  fontSize: 13.sp,
                ),
              ),
            ],
          ),
        ),
        Icon(Icons.search_rounded, size: 28.sp, color: const Color(0xFF172055)),
      ],
    );
  }
}

class _Tabs extends StatefulWidget {
  final String activeStatus;
  final ValueChanged<int> onSelected;

  const _Tabs({required this.activeStatus, required this.onSelected});

  @override
  State<_Tabs> createState() => _TabsState();
}

class _TabsState extends State<_Tabs> {
  late final ScrollController _scrollController;
  late final List<GlobalKey> _tabKeys;

  @override
  void initState() {
    super.initState();
    _scrollController = ScrollController();
    _tabKeys = List.generate(_pesananTabs.length, (_) => GlobalKey());
    WidgetsBinding.instance.addPostFrameCallback((_) => _scrollToActive());
  }

  @override
  void didUpdateWidget(covariant _Tabs oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.activeStatus != widget.activeStatus) {
      WidgetsBinding.instance.addPostFrameCallback((_) => _scrollToActive());
    }
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  void _scrollToActive() {
    if (!mounted) return;
    final index = _pesananTabs.keys.toList().indexOf(widget.activeStatus);
    if (index < 0 || index >= _tabKeys.length) return;
    final context = _tabKeys[index].currentContext;
    if (context == null) return;
    Scrollable.ensureVisible(
      context,
      duration: const Duration(milliseconds: 240),
      curve: Curves.easeOutCubic,
      alignment: 0.5,
      alignmentPolicy: ScrollPositionAlignmentPolicy.explicit,
    );
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 52.h,
      child: ListView.separated(
        controller: _scrollController,
        padding: EdgeInsets.symmetric(horizontal: 18.w),
        scrollDirection: Axis.horizontal,
        itemBuilder: (context, index) {
          final key = _pesananTabs.keys.elementAt(index);
          final active = widget.activeStatus == key;
          return GestureDetector(
            key: _tabKeys[index],
            onTap: () => widget.onSelected(index),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              padding: EdgeInsets.symmetric(horizontal: 12.w),
              decoration: BoxDecoration(
                border: Border(
                  bottom: BorderSide(
                    color:
                        active ? AppColors.primaryPurple : Colors.transparent,
                    width: 2,
                  ),
                ),
              ),
              alignment: Alignment.center,
              child: Text(
                _pesananTabs[key]!,
                style: AppTextStyles.bodySmall.copyWith(
                  color: active
                      ? AppColors.primaryPurple
                      : const Color(0xFF27345F),
                  fontWeight: active ? FontWeight.w900 : FontWeight.w700,
                ),
              ),
            ),
          );
        },
        separatorBuilder: (_, __) => SizedBox(width: 12.w),
        itemCount: _pesananTabs.length,
      ),
    );
  }
}

class _OrderCard extends StatefulWidget {
  final Pesanan order;

  const _OrderCard({required this.order});

  @override
  State<_OrderCard> createState() => _OrderCardState();
}

class _OrderCardState extends State<_OrderCard> {
  Timer? _timer;
  bool _refreshRequested = false;

  Pesanan get order => widget.order;

  @override
  void initState() {
    super.initState();
    _syncTimer();
  }

  @override
  void didUpdateWidget(covariant _OrderCard oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.order.paymentExpiresAt != widget.order.paymentExpiresAt ||
        oldWidget.order.status != widget.order.status ||
        oldWidget.order.paymentStatus != widget.order.paymentStatus) {
      _refreshRequested = false;
      _syncTimer();
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _syncTimer() {
    _timer?.cancel();
    if (!_hasActivePaymentCountdown(order)) return;
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      final remaining = _paymentRemaining(order);
      if (remaining <= Duration.zero && !_refreshRequested) {
        _refreshRequested = true;
        context.read<PesananBloc>().add(const PesananRequested());
      }
      setState(() {});
    });
  }

  @override
  Widget build(BuildContext context) {
    final images = order.items.take(3).toList();
    final canPay = _canPayOrder(order);
    final hasCountdown = _hasActivePaymentCountdown(order);
    return Container(
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF18214D).withValues(alpha: 0.05),
            blurRadius: 20,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  '#${order.noPesanan}',
                  style: AppTextStyles.bodyLarge.copyWith(
                    color: const Color(0xFF111827),
                    fontWeight: FontWeight.w900,
                  ),
                ),
              ),
              _StatusChip(status: order.status),
            ],
          ),
          SizedBox(height: 4.h),
          Text(
            _formatDate(order.createdAt),
            style: AppTextStyles.caption.copyWith(
              color: const Color(0xFF526086),
              fontWeight: FontWeight.w700,
            ),
          ),
          if (hasCountdown) ...[
            SizedBox(height: 12.h),
            _PaymentCountdown(order: order),
          ],
          SizedBox(height: 16.h),
          Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        for (final item in images) ...[
                          _ProductImage(path: item.imagePath),
                          SizedBox(width: 8.w),
                        ],
                        if (order.items.length > 3)
                          Container(
                            width: 42.w,
                            height: 42.w,
                            alignment: Alignment.center,
                            decoration: BoxDecoration(
                              color: const Color(0xFFF3F4F8),
                              borderRadius: BorderRadius.circular(10.r),
                            ),
                            child: Text(
                              '+${order.items.length - 3}',
                              style: AppTextStyles.caption.copyWith(
                                fontWeight: FontWeight.w900,
                              ),
                            ),
                          ),
                      ],
                    ),
                    SizedBox(height: 8.h),
                    Text(
                      '${order.items.fold<int>(0, (sum, item) => sum + item.qty)} Produk',
                      style: AppTextStyles.caption.copyWith(
                        color: const Color(0xFF27345F),
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ],
                ),
              ),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    'Total Pembayaran',
                    style: AppTextStyles.caption.copyWith(
                      color: const Color(0xFF526086),
                    ),
                  ),
                  SizedBox(height: 4.h),
                  Text(
                    _rupiah(order.total),
                    style: AppTextStyles.h5.copyWith(
                      color: AppColors.primaryPurple,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                  SizedBox(height: 8.h),
                  Text(
                    order.paymentMethod.toUpperCase(),
                    style: AppTextStyles.caption.copyWith(
                      color: const Color(0xFF111827),
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ],
              ),
            ],
          ),
          SizedBox(height: 16.h),
          Row(
            children: [
              Expanded(
                child: _ActionButton(
                  label: 'Lihat Detail',
                  icon: Icons.receipt_long_rounded,
                  color: AppColors.primaryPurple,
                  onTap: () => _showOrderDetailSheet(context, order),
                ),
              ),
              if (canPay) ...[
                SizedBox(width: 10.w),
                Expanded(
                  child: _ActionButton(
                    label: 'Bayar Sekarang',
                    icon: Icons.payment_rounded,
                    color: AppColors.success,
                    onTap: () => _showPaymentSheet(context, order),
                  ),
                ),
              ],
            ],
          ),
        ],
      ),
    );
  }
}

class _ProductImage extends StatelessWidget {
  final String path;

  const _ProductImage({required this.path});

  @override
  Widget build(BuildContext context) {
    final url = AppConstants.publicAssetUrl(path);
    return ClipRRect(
      borderRadius: BorderRadius.circular(10.r),
      child: Container(
        width: 48.w,
        height: 48.w,
        color: const Color(0xFFF3F1FF),
        child: url.isEmpty
            ? Icon(Icons.inventory_2_outlined,
                color: AppColors.primaryPurple, size: 22.sp)
            : CachedNetworkImage(imageUrl: url, fit: BoxFit.cover),
      ),
    );
  }
}

class _StatusChip extends StatelessWidget {
  final String status;

  const _StatusChip({required this.status});

  @override
  Widget build(BuildContext context) {
    final label = _statusLabel(status);
    final color = status == 'selesai'
        ? const Color(0xFF17A75B)
        : status == 'dibatalkan'
            ? const Color(0xFFEF4444)
            : status == 'dikirim'
                ? const Color(0xFF2F80ED)
                : const Color(0xFFF59E0B);
    return Container(
      padding: EdgeInsets.symmetric(horizontal: 10.w, vertical: 6.h),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        label,
        style: AppTextStyles.caption.copyWith(
          color: color,
          fontWeight: FontWeight.w900,
        ),
      ),
    );
  }
}

class _PaymentCountdown extends StatelessWidget {
  final Pesanan order;

  const _PaymentCountdown({required this.order});

  @override
  Widget build(BuildContext context) {
    final remaining = _paymentRemaining(order);
    final isExpired = remaining <= Duration.zero;
    return Container(
      width: double.infinity,
      padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 10.h),
      decoration: BoxDecoration(
        color: const Color(0xFFFFF7E8),
        borderRadius: BorderRadius.circular(12.r),
        border: Border.all(color: const Color(0xFFFFE0A8)),
      ),
      child: Row(
        children: [
          Icon(
            Icons.timer_outlined,
            color: const Color(0xFFF08A00),
            size: 18.sp,
          ),
          SizedBox(width: 8.w),
          Expanded(
            child: Text(
              isExpired
                  ? 'Waktu pembayaran habis'
                  : 'Bayar sebelum ${_formatDuration(remaining)}',
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: AppTextStyles.caption.copyWith(
                color: const Color(0xFF9A5B00),
                fontWeight: FontWeight.w900,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ActionButton extends StatelessWidget {
  final String label;
  final IconData icon;
  final Color color;
  final VoidCallback onTap;

  const _ActionButton({
    required this.label,
    required this.icon,
    required this.onTap,
    this.color = AppColors.primaryPurple,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Container(
        height: 42.h,
        decoration: BoxDecoration(
          color: color,
          borderRadius: BorderRadius.circular(12.r),
          boxShadow: [
            BoxShadow(
              color: color.withValues(alpha: 0.22),
              blurRadius: 14,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              icon,
              size: 16.sp,
              color: Colors.white,
            ),
            SizedBox(width: 6.w),
            Text(
              label,
              style: AppTextStyles.caption.copyWith(
                color: Colors.white,
                fontWeight: FontWeight.w900,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

void _showOrderDetailSheet(BuildContext context, Pesanan order) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (_) => _SheetShell(
      title: 'Detail Pesanan',
      child: _OrderDetailContent(order: order),
    ),
  );
}

void _showPaymentSheet(BuildContext context, Pesanan order) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (_) => BlocProvider.value(
      value: context.read<PesananBloc>(),
      child: _SheetShell(
        title: 'Bayar Pesanan',
        child: _PaymentContent(order: order),
      ),
    ),
  );
}

class _SheetShell extends StatelessWidget {
  final String title;
  final Widget child;

  const _SheetShell({required this.title, required this.child});

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      top: false,
      child: DraggableScrollableSheet(
        initialChildSize: 0.78,
        minChildSize: 0.48,
        maxChildSize: 0.92,
        builder: (context, controller) {
          return Container(
            padding: EdgeInsets.fromLTRB(18.w, 12.h, 18.w, 20.h),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.vertical(top: Radius.circular(28.r)),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.12),
                  blurRadius: 28,
                  offset: const Offset(0, -8),
                ),
              ],
            ),
            child: ListView(
              controller: controller,
              children: [
                Center(
                  child: Container(
                    width: 44.w,
                    height: 4.h,
                    decoration: BoxDecoration(
                      color: const Color(0xFFE1E5F2),
                      borderRadius: BorderRadius.circular(999),
                    ),
                  ),
                ),
                SizedBox(height: 16.h),
                Row(
                  children: [
                    Expanded(child: Text(title, style: AppTextStyles.h4)),
                    IconButton(
                      onPressed: () => Navigator.of(context).pop(),
                      icon: const Icon(Icons.close_rounded),
                    ),
                  ],
                ),
                SizedBox(height: 12.h),
                child,
              ],
            ),
          );
        },
      ),
    );
  }
}

class _OrderDetailContent extends StatelessWidget {
  final Pesanan order;

  const _OrderDetailContent({required this.order});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _DetailHero(order: order),
        SizedBox(height: 16.h),
        _DetailSection(
          title: 'Produk',
          children: [
            for (final item in order.items)
              Padding(
                padding: EdgeInsets.only(bottom: 12.h),
                child: Row(
                  children: [
                    _ProductImage(path: item.imagePath),
                    SizedBox(width: 12.w),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            item.name,
                            style: AppTextStyles.label
                                .copyWith(fontWeight: FontWeight.w900),
                          ),
                          Text(
                            '${item.qty} x ${_rupiah(item.price)}',
                            style: AppTextStyles.caption.copyWith(
                              color: const Color(0xFF6B7280),
                            ),
                          ),
                        ],
                      ),
                    ),
                    Text(
                      _rupiah(item.qty * item.price),
                      style: AppTextStyles.caption.copyWith(
                        color: AppColors.primaryPurple,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
        SizedBox(height: 14.h),
        _DetailSection(
          title: 'Ringkasan',
          children: [
            _InfoRow('Subtotal', _rupiah(order.subtotal)),
            _InfoRow('Ongkos Kirim',
                order.shippingFee == 0 ? 'Gratis' : _rupiah(order.shippingFee)),
            _InfoRow('Diskon', '- ${_rupiah(order.discount)}'),
            const Divider(height: 22),
            _InfoRow('Total', _rupiah(order.total), highlight: true),
          ],
        ),
        if (order.shippingAddress.isNotEmpty) ...[
          SizedBox(height: 14.h),
          _DetailSection(
            title: 'Alamat Pengiriman',
            children: [
              Text(
                order.shippingAddress,
                style: AppTextStyles.caption
                    .copyWith(color: const Color(0xFF27345F)),
              ),
            ],
          ),
        ],
      ],
    );
  }
}

class _PaymentContent extends StatelessWidget {
  final Pesanan order;

  const _PaymentContent({required this.order});

  @override
  Widget build(BuildContext context) {
    if (order.paymentMethod == 'cod') {
      return Column(
        children: [
          _DetailHero(order: order),
          SizedBox(height: 16.h),
          const _NoticeBox(
            icon: Icons.payments_outlined,
            title: 'COD aktif',
            message:
                'Pesanan ini dibayar saat barang diterima. Admin akan memproses status pesanan dari web admin.',
          ),
        ],
      );
    }

    return BlocBuilder<PesananBloc, PesananState>(
      builder: (context, state) {
        final isUploading = state.payingOrderId == order.id;
        return Column(
          children: [
            _DetailHero(order: order),
            SizedBox(height: 16.h),
            Container(
              width: double.infinity,
              padding: EdgeInsets.all(14.w),
              decoration: BoxDecoration(
                color: const Color(0xFFFBF8FF),
                borderRadius: BorderRadius.circular(16.r),
                border: Border.all(color: const Color(0xFFE4D8FF)),
              ),
              child: Column(
                children: [
                  Text(
                    'Scan QRIS untuk pembayaran',
                    style: AppTextStyles.label
                        .copyWith(fontWeight: FontWeight.w900),
                  ),
                  SizedBox(height: 12.h),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(12.r),
                    child: Image.asset(
                      'assets/images/QRIS.jpeg',
                      width: 190.w,
                      fit: BoxFit.contain,
                    ),
                  ),
                  SizedBox(height: 14.h),
                  _InfoRow('Total Pembayaran', _rupiah(order.total),
                      highlight: true),
                ],
              ),
            ),
            SizedBox(height: 16.h),
            _ActionButton(
              label: isUploading ? 'Mengupload...' : 'Upload Bukti Bayar',
              icon: Icons.upload_file_rounded,
              onTap: isUploading
                  ? () {}
                  : () async {
                      final picker = ImagePicker();
                      final image = await picker.pickImage(
                        source: ImageSource.gallery,
                        imageQuality: 82,
                        maxWidth: 1600,
                      );
                      if (image == null || !context.mounted) return;
                      context.read<PesananBloc>().add(
                            PesananPaymentProofUploaded(
                              orderId: order.id,
                              path: image.path,
                            ),
                          );
                    },
            ),
            if (order.paymentProofPath.isNotEmpty) ...[
              SizedBox(height: 12.h),
              const _NoticeBox(
                icon: Icons.verified_rounded,
                title: 'Bukti bayar sudah diterima',
                message:
                    'Status pembayaran sedang menunggu verifikasi dari admin.',
              ),
            ],
          ],
        );
      },
    );
  }
}

class _DetailHero extends StatelessWidget {
  final Pesanan order;

  const _DetailHero({required this.order});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: const Color(0xFFFBFAFF),
        borderRadius: BorderRadius.circular(18.r),
        border: Border.all(color: const Color(0xFFE4D8FF)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  '#${order.noPesanan}',
                  style: AppTextStyles.h5.copyWith(
                    fontWeight: FontWeight.w900,
                  ),
                ),
              ),
              _StatusChip(status: order.status),
            ],
          ),
          SizedBox(height: 8.h),
          _InfoRow('Tanggal', _formatDate(order.createdAt)),
          _InfoRow('Pelanggan',
              order.customerName.isEmpty ? '-' : order.customerName),
          _InfoRow('No. HP',
              order.customerPhone.isEmpty ? '-' : order.customerPhone),
          _InfoRow('Metode', order.paymentMethod.toUpperCase()),
          _InfoRow('Status Bayar', _paymentStatusLabel(order.paymentStatus)),
          if (_hasActivePaymentCountdown(order))
            _InfoRow(
              'Sisa Waktu',
              _formatDuration(_paymentRemaining(order)),
              highlight: true,
            ),
          if (order.cancellationReason.isNotEmpty)
            _InfoRow('Alasan Batal', order.cancellationReason),
        ],
      ),
    );
  }
}

class _DetailSection extends StatelessWidget {
  final String title;
  final List<Widget> children;

  const _DetailSection({required this.title, required this.children});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title,
              style: AppTextStyles.label.copyWith(fontWeight: FontWeight.w900)),
          SizedBox(height: 12.h),
          ...children,
        ],
      ),
    );
  }
}

class _InfoRow extends StatelessWidget {
  final String label;
  final String value;
  final bool highlight;

  const _InfoRow(this.label, this.value, {this.highlight = false});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(bottom: 8.h),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Text(
              label,
              style: AppTextStyles.caption
                  .copyWith(color: const Color(0xFF6B7280)),
            ),
          ),
          SizedBox(width: 12.w),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: AppTextStyles.caption.copyWith(
                color: highlight
                    ? AppColors.primaryPurple
                    : const Color(0xFF111827),
                fontWeight: highlight ? FontWeight.w900 : FontWeight.w800,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _NoticeBox extends StatelessWidget {
  final IconData icon;
  final String title;
  final String message;

  const _NoticeBox({
    required this.icon,
    required this.title,
    required this.message,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: AppColors.softPurple.withValues(alpha: 0.62),
        borderRadius: BorderRadius.circular(14.r),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: AppColors.primaryPurple, size: 22.sp),
          SizedBox(width: 12.w),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: AppTextStyles.label.copyWith(
                    fontWeight: FontWeight.w900,
                  ),
                ),
                SizedBox(height: 4.h),
                Text(
                  message,
                  style: AppTextStyles.caption
                      .copyWith(color: const Color(0xFF56617F)),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _EmptyOrders extends StatelessWidget {
  const _EmptyOrders();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Text(
        'Belum ada pesanan.',
        style:
            AppTextStyles.bodyMedium.copyWith(color: const Color(0xFF6B7280)),
      ),
    );
  }
}

String _statusLabel(String status) {
  switch (status) {
    case 'menunggu_pembayaran':
      return 'Menunggu Pembayaran';
    case 'menunggu':
      return 'Menunggu';
    case 'diproses':
      return 'Diproses';
    case 'dikirim':
      return 'Dikirim';
    case 'selesai':
      return 'Selesai';
    case 'dibatalkan':
      return 'Dibatalkan';
    default:
      return status;
  }
}

String _paymentStatusLabel(String status) {
  switch (status) {
    case 'menunggu_pembayaran':
      return 'Menunggu Pembayaran';
    case 'menunggu_verifikasi':
      return 'Menunggu Verifikasi';
    case 'lunas':
      return 'Lunas';
    case 'gagal':
      return 'Gagal';
    default:
      return status.isEmpty ? '-' : status;
  }
}

String _formatDate(String value) {
  return DateFormat('d MMM yyyy • HH:mm WIB', 'id_ID')
      .format(DateTime.parse(value).toLocal());
}

bool _canPayOrder(Pesanan order) {
  return order.paymentMethod == 'qris' &&
      order.status == 'menunggu_pembayaran' &&
      order.paymentStatus == 'menunggu_pembayaran' &&
      _paymentRemaining(order) > Duration.zero;
}

String _rupiah(int value) {
  return NumberFormat.currency(locale: 'id_ID', symbol: 'Rp ', decimalDigits: 0)
      .format(value);
}

bool _hasActivePaymentCountdown(Pesanan order) {
  return order.paymentMethod == 'qris' &&
      order.status == 'menunggu_pembayaran' &&
      order.paymentStatus == 'menunggu_pembayaran' &&
      order.paymentExpiresAt.isNotEmpty;
}

Duration _paymentRemaining(Pesanan order) {
  final expiresAt = DateTime.tryParse(order.paymentExpiresAt);
  if (expiresAt == null) return Duration.zero;
  final remaining = expiresAt.toLocal().difference(DateTime.now());
  return remaining.isNegative ? Duration.zero : remaining;
}

String _formatDuration(Duration duration) {
  final minutes = duration.inMinutes.remainder(60).toString().padLeft(2, '0');
  final seconds = duration.inSeconds.remainder(60).toString().padLeft(2, '0');
  return '$minutes:$seconds';
}
