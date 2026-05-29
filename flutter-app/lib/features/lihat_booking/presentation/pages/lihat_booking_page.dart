import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'package:pawcare/core/injector.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';
import 'package:pawcare/features/lihat_booking/domain/entities/lihat_booking.dart';
import 'package:pawcare/features/lihat_booking/presentation/bloc/lihat_booking_bloc.dart';

class LihatBookingPage extends StatelessWidget {
  const LihatBookingPage({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (_) =>
          getIt<LihatBookingBloc>()..add(const LihatBookingRequested()),
      child: const _LihatBookingView(),
    );
  }
}

const Map<String, String> _bookingTabs = {
  'all': 'Semua',
  'Menunggu': 'Menunggu',
  'Sedang Mandi': 'Sedang Mandi',
  'Sedang Berlangsung': 'Berlangsung',
  'Sedang Grooming': 'Grooming',
  'Pengeringan': 'Pengeringan',
  'Selesai': 'Selesai',
  'Dibatalkan': 'Dibatalkan',
};

class _LihatBookingView extends StatefulWidget {
  const _LihatBookingView();

  @override
  State<_LihatBookingView> createState() => _LihatBookingViewState();
}

class _LihatBookingViewState extends State<_LihatBookingView> {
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
    final status = _bookingTabs.keys.elementAt(index);
    context.read<LihatBookingBloc>().add(LihatBookingStatusChanged(status));
    _pageController.animateToPage(
      index,
      duration: const Duration(milliseconds: 240),
      curve: Curves.easeOutCubic,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        bottom: false,
        child: ColoredBox(
          color: const Color(0xFFFBFAFF),
          child: BlocConsumer<LihatBookingBloc, LihatBookingState>(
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
                          color:
                              const Color(0xFF18214D).withValues(alpha: 0.05),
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
                      itemCount: _bookingTabs.length,
                      onPageChanged: (index) {
                        final status = _bookingTabs.keys.elementAt(index);
                        if (state.filterStatus != status) {
                          context
                              .read<LihatBookingBloc>()
                              .add(LihatBookingStatusChanged(status));
                        }
                      },
                      itemBuilder: (context, index) {
                        final status = _bookingTabs.keys.elementAt(index);
                        return _BookingList(
                          key: PageStorageKey('lihat-booking-$status'),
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
        InkWell(
          borderRadius: BorderRadius.circular(12.r),
          onTap: () => context.pop(),
          child: Container(
            width: 42.w,
            height: 42.w,
            decoration: BoxDecoration(
              color: const Color(0xFFF6F2FF),
              borderRadius: BorderRadius.circular(12.r),
            ),
            child: Icon(
              Icons.arrow_back_ios_new_rounded,
              color: AppColors.primaryPurple,
              size: 18.sp,
            ),
          ),
        ),
        SizedBox(width: 12.w),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Booking Saya',
                style: AppTextStyles.h3.copyWith(
                  color: const Color(0xFF111827),
                  fontSize: 25.sp,
                  fontWeight: FontWeight.w900,
                ),
              ),
              SizedBox(height: 6.h),
              Text(
                'Pantau grooming dan antar jemput hewanmu',
                style: AppTextStyles.bodySmall.copyWith(
                  color: const Color(0xFF4B557A),
                  fontSize: 13.sp,
                ),
              ),
            ],
          ),
        ),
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
    _tabKeys = List.generate(_bookingTabs.length, (_) => GlobalKey());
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
    final index = _bookingTabs.keys.toList().indexOf(widget.activeStatus);
    if (index < 0) return;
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
        itemCount: _bookingTabs.length,
        separatorBuilder: (_, __) => SizedBox(width: 12.w),
        itemBuilder: (context, index) {
          final key = _bookingTabs.keys.elementAt(index);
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
                _bookingTabs[key]!,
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
      ),
    );
  }
}

class _BookingList extends StatelessWidget {
  final LihatBookingState state;

  const _BookingList({required this.state, super.key});

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      color: AppColors.primaryPurple,
      onRefresh: () async {
        context.read<LihatBookingBloc>().add(const LihatBookingRequested());
      },
      child: CustomScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        slivers: [
          if (state.status == LihatBookingLoadStatus.loading)
            const SliverFillRemaining(
              hasScrollBody: false,
              child: Center(
                child: CircularProgressIndicator(
                  color: AppColors.primaryPurple,
                ),
              ),
            )
          else if (state.bookings.isEmpty)
            const SliverFillRemaining(
              hasScrollBody: false,
              child: _EmptyBookings(),
            )
          else
            SliverPadding(
              padding: EdgeInsets.fromLTRB(18.w, 10.h, 18.w, 110.h),
              sliver: SliverList.separated(
                itemCount: state.bookings.length,
                separatorBuilder: (_, __) => SizedBox(height: 12.h),
                itemBuilder: (context, index) => _BookingCard(
                  booking: state.bookings[index],
                  uploading: state.payingBookingId == state.bookings[index].id,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _BookingCard extends StatelessWidget {
  final LihatBooking booking;
  final bool uploading;

  const _BookingCard({required this.booking, required this.uploading});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.all(16.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18.r),
        border: Border.all(color: const Color(0xFFE1E5F2)),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF18214D).withValues(alpha: 0.04),
            blurRadius: 16,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Text(
                  '#BOOK-${booking.id.length > 6 ? booking.id.substring(booking.id.length - 6) : booking.id}',
                  style: AppTextStyles.h5.copyWith(
                    fontWeight: FontWeight.w900,
                    fontSize: 17.sp,
                  ),
                ),
              ),
              _Chip(label: booking.status, color: AppColors.primaryPurple),
            ],
          ),
          SizedBox(height: 8.h),
          Text(
            _formatDate(booking.bookingAt),
            style: AppTextStyles.caption.copyWith(
              color: const Color(0xFF56617D),
              fontWeight: FontWeight.w700,
            ),
          ),
          SizedBox(height: 16.h),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 56.w,
                height: 56.w,
                decoration: BoxDecoration(
                  color: const Color(0xFFF1EEFF),
                  borderRadius: BorderRadius.circular(14.r),
                ),
                child: Icon(
                  Icons.pets_rounded,
                  color: AppColors.primaryPurple,
                  size: 26.sp,
                ),
              ),
              SizedBox(width: 12.w),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      booking.petName,
                      style: AppTextStyles.bodyMedium.copyWith(
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                    SizedBox(height: 3.h),
                    Text(
                      booking.service,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: AppTextStyles.caption,
                    ),
                    SizedBox(height: 8.h),
                    Wrap(
                      spacing: 6.w,
                      runSpacing: 6.h,
                      children: [
                        _Chip(
                          label: booking.paymentStatus,
                          color: booking.isUnpaid
                              ? const Color(0xFFF59E0B)
                              : const Color(0xFF16A34A),
                        ),
                        if (booking.isPickup)
                          _Chip(
                            label: _deliveryLabel(booking.deliveryStatus),
                            color: const Color(0xFF2563EB),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              SizedBox(width: 10.w),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text('Total', style: AppTextStyles.caption),
                  Text(
                    _currency(booking.total),
                    style: AppTextStyles.h5.copyWith(
                      color: AppColors.primaryPurple,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                  Text(
                    booking.paymentMethod.toUpperCase(),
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
                  onTap: () => _showDetailSheet(context, booking),
                ),
              ),
              SizedBox(width: 10.w),
              Expanded(
                child: _ActionButton(
                  label: uploading ? 'Upload...' : 'Bayar Sekarang',
                  icon: Icons.upload_file_rounded,
                  color: const Color(0xFF16A34A),
                  onTap: booking.canUploadPayment && !uploading
                      ? () => _showPaymentSheet(context, booking)
                      : null,
                ),
              ),
            ],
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
  final VoidCallback? onTap;

  const _ActionButton({
    required this.label,
    required this.icon,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final enabled = onTap != null;
    return SizedBox(
      height: 44.h,
      child: ElevatedButton.icon(
        onPressed: onTap,
        icon: Icon(icon, size: 18.sp),
        label: FittedBox(child: Text(label)),
        style: ElevatedButton.styleFrom(
          backgroundColor: enabled ? color : const Color(0xFFD7DDEB),
          foregroundColor: Colors.white,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12.r),
          ),
        ),
      ),
    );
  }
}

class _Chip extends StatelessWidget {
  final String label;
  final Color color;

  const _Chip({required this.label, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.symmetric(horizontal: 10.w, vertical: 6.h),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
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

class _EmptyBookings extends StatelessWidget {
  const _EmptyBookings();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: EdgeInsets.all(26.w),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.event_busy_rounded,
              color: AppColors.primaryPurple,
              size: 52.sp,
            ),
            SizedBox(height: 12.h),
            Text(
              'Belum ada booking',
              style: AppTextStyles.h5.copyWith(fontWeight: FontWeight.w900),
            ),
            SizedBox(height: 6.h),
            Text(
              'Booking grooming kamu akan muncul di sini.',
              textAlign: TextAlign.center,
              style: AppTextStyles.caption,
            ),
          ],
        ),
      ),
    );
  }
}

void _showDetailSheet(BuildContext context, LihatBooking booking) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.white,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(22.r)),
    ),
    builder: (_) => DraggableScrollableSheet(
      expand: false,
      initialChildSize: 0.72,
      maxChildSize: 0.9,
      minChildSize: 0.45,
      builder: (context, controller) => ListView(
        controller: controller,
        padding: EdgeInsets.fromLTRB(20.w, 18.h, 20.w, 28.h),
        children: [
          Text(
            'Detail Booking',
            style: AppTextStyles.h4.copyWith(fontWeight: FontWeight.w900),
          ),
          SizedBox(height: 16.h),
          Text(
            'Status Progress',
            style: AppTextStyles.h5.copyWith(fontWeight: FontWeight.w900),
          ),
          SizedBox(height: 12.h),
          ..._progressStatuses.map(
            (status) => _ProgressRow(
              label: status,
              active: status == booking.status,
              done: _progressStatuses.indexOf(status) <
                  _progressStatuses.indexOf(booking.status),
            ),
          ),
          SizedBox(height: 16.h),
          _InfoRow('Hewan', '${booking.petName} ${booking.petType}'),
          _InfoRow('Layanan', booking.service),
          _InfoRow('Jadwal', _formatDate(booking.bookingAt)),
          _InfoRow('Pembayaran', booking.paymentStatus),
          if (booking.isPickup)
            _InfoRow('Antar Jemput', _deliveryLabel(booking.deliveryStatus)),
          _InfoRow('Total', _currency(booking.total), highlight: true),
        ],
      ),
    ),
  );
}

void _showPaymentSheet(BuildContext context, LihatBooking booking) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.white,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(22.r)),
    ),
    builder: (_) => BlocProvider.value(
      value: context.read<LihatBookingBloc>(),
      child: _PaymentProofSheet(booking: booking),
    ),
  );
}

class _PaymentProofSheet extends StatefulWidget {
  final LihatBooking booking;

  const _PaymentProofSheet({required this.booking});

  @override
  State<_PaymentProofSheet> createState() => _PaymentProofSheetState();
}

class _PaymentProofSheetState extends State<_PaymentProofSheet> {
  String _proofPath = '';

  Future<void> _pickProof() async {
    final image = await ImagePicker().pickImage(
      source: ImageSource.gallery,
      imageQuality: 80,
    );
    if (image == null || !mounted) return;
    setState(() => _proofPath = image.path);
  }

  @override
  Widget build(BuildContext context) {
    final canSubmit = _proofPath.isNotEmpty;
    return Padding(
      padding: EdgeInsets.fromLTRB(
        20.w,
        18.h,
        20.w,
        20.h + MediaQuery.of(context).viewInsets.bottom,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Bayar Booking',
            style: AppTextStyles.h4.copyWith(fontWeight: FontWeight.w900),
          ),
          SizedBox(height: 8.h),
          Text(
            'Upload bukti pembayaran QRIS dulu sebelum tombol bayar bisa dipakai.',
            style: AppTextStyles.bodySmall
                .copyWith(color: const Color(0xFF56617D)),
          ),
          SizedBox(height: 16.h),
          Center(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(14.r),
              child: Image.asset(
                'assets/images/QRIS.jpeg',
                width: 168.w,
                height: 168.w,
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => Container(
                  width: 168.w,
                  height: 168.w,
                  color: const Color(0xFFF2EEFF),
                  child: Icon(
                    Icons.qr_code_2_rounded,
                    color: AppColors.primaryPurple,
                    size: 70.sp,
                  ),
                ),
              ),
            ),
          ),
          SizedBox(height: 16.h),
          _ActionButton(
            label: _proofPath.isEmpty
                ? 'Upload Bukti'
                : _proofPath.split('/').last,
            icon: Icons.upload_file_rounded,
            color: AppColors.primaryPurple,
            onTap: _pickProof,
          ),
          SizedBox(height: 12.h),
          SizedBox(
            width: double.infinity,
            height: 48.h,
            child: ElevatedButton(
              onPressed: canSubmit
                  ? () {
                      context.read<LihatBookingBloc>().add(
                            LihatBookingPaymentProofUploaded(
                              bookingId: widget.booking.id,
                              path: _proofPath,
                            ),
                          );
                    }
                  : null,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF16A34A),
                disabledBackgroundColor: const Color(0xFFD7DDEB),
                foregroundColor: Colors.white,
                elevation: 0,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12.r),
                ),
              ),
              child: Text(
                'Bayar Sekarang',
                style: AppTextStyles.buttonSmall.copyWith(
                  fontWeight: FontWeight.w900,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

const List<String> _progressStatuses = [
  'Menunggu',
  'Sedang Mandi',
  'Sedang Berlangsung',
  'Sedang Grooming',
  'Pengeringan',
  'Selesai',
];

class _ProgressRow extends StatelessWidget {
  final String label;
  final bool active;
  final bool done;

  const _ProgressRow({
    required this.label,
    required this.active,
    required this.done,
  });

  @override
  Widget build(BuildContext context) {
    final color =
        active || done ? AppColors.primaryPurple : const Color(0xFFCBD5E1);
    return Padding(
      padding: EdgeInsets.symmetric(vertical: 7.h),
      child: Row(
        children: [
          Container(
            width: 16.w,
            height: 16.w,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: active ? AppColors.primaryPurple : Colors.white,
              border: Border.all(color: color),
            ),
          ),
          SizedBox(width: 14.w),
          Text(
            label,
            style: AppTextStyles.bodyMedium.copyWith(
              color: active ? const Color(0xFF111827) : const Color(0xFF8B95A7),
              fontWeight: FontWeight.w900,
            ),
          ),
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
      padding: EdgeInsets.symmetric(vertical: 7.h),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 110.w,
            child: Text(label, style: AppTextStyles.caption),
          ),
          Expanded(
            child: Text(
              value.isEmpty ? '-' : value,
              textAlign: TextAlign.right,
              style: AppTextStyles.bodySmall.copyWith(
                color: highlight
                    ? AppColors.primaryPurple
                    : const Color(0xFF111827),
                fontWeight: FontWeight.w900,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

String _deliveryLabel(String status) {
  if (status == 'Diantar ke Rumah') return 'Hewan sedang diantarkan ke rumah';
  if (status == 'Dijemput') return 'Hewan sudah dijemput';
  if (status == 'Menunggu Jemput') return 'Menunggu penjemputan';
  return status;
}

String _currency(int value) {
  final text = value.toString().replaceAllMapped(
        RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
        (match) => '${match[1]}.',
      );
  return 'Rp $text';
}

String _formatDate(String value) {
  final date = DateTime.tryParse(value);
  if (date == null) return '-';
  return DateFormat('dd MMM yyyy • HH:mm', 'id_ID').format(date.toLocal());
}
