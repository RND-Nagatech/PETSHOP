import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:pawcare/core/constants/app_constants.dart';
import 'package:pawcare/core/injector.dart';
import 'package:pawcare/core/router/route_names.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';
import 'package:pawcare/features/booking_layanan/domain/entities/booking_layanan.dart';
import 'package:pawcare/features/booking_layanan/presentation/bloc/booking_layanan_bloc.dart';

class BookingLayananPage extends StatelessWidget {
  final String? initialServiceId;

  const BookingLayananPage({super.key, this.initialServiceId});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (_) => getIt<BookingLayananBloc>()
        ..add(BookingLayananRequested(initialServiceId: initialServiceId)),
      child: const _BookingLayananView(),
    );
  }
}

class _BookingLayananView extends StatelessWidget {
  const _BookingLayananView();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: ColoredBox(
          color: const Color(0xFFFBFAFF),
          child: BlocConsumer<BookingLayananBloc, BookingLayananState>(
            listenWhen: (previous, current) =>
                previous.errorMessage != current.errorMessage,
            listener: (context, state) {
              if (state.errorMessage.isEmpty) return;
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text(state.errorMessage)),
              );
            },
            builder: (context, state) {
              if (state.status == BookingLayananStatus.loading ||
                  state.status == BookingLayananStatus.initial) {
                return const Center(
                  child: CircularProgressIndicator(
                    color: AppColors.primaryPurple,
                  ),
                );
              }

              if (state.status == BookingLayananStatus.failure) {
                return _ErrorView(message: state.errorMessage);
              }

              return Column(
                children: [
                  _Header(step: state.step),
                  Expanded(
                    child: AnimatedSwitcher(
                      duration: const Duration(milliseconds: 250),
                      switchInCurve: Curves.easeOutCubic,
                      switchOutCurve: Curves.easeInCubic,
                      child: state.step == 1
                          ? const _BookingStep(key: ValueKey('booking-step'))
                          : state.step == 2
                              ? const _PaymentStep(
                                  key: ValueKey('payment-step'))
                              : const _SuccessStep(
                                  key: ValueKey('success-step')),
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
  final int step;

  const _Header({required this.step});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.fromLTRB(18.w, 10.h, 18.w, 16.h),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF1B2140).withValues(alpha: 0.05),
            blurRadius: 18,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        children: [
          Row(
            children: [
              _IconButton(
                icon: Icons.arrow_back_ios_new_rounded,
                onTap: () => context.pop(),
              ),
              SizedBox(width: 12.w),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      step == 3 ? 'Booking Berhasil!' : 'Booking Grooming',
                      style: AppTextStyles.h5.copyWith(
                        fontSize: 18.sp,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    Text(
                      step == 1
                          ? 'Lengkapi data untuk membuat booking'
                          : step == 2
                              ? 'Selesaikan pembayaran Anda'
                              : 'Terima kasih, pesanan telah dibuat',
                      style: AppTextStyles.caption.copyWith(fontSize: 11.sp),
                    ),
                  ],
                ),
              ),
            ],
          ),
          SizedBox(height: 18.h),
          _Stepper(currentStep: step),
        ],
      ),
    );
  }
}

class _Stepper extends StatelessWidget {
  final int currentStep;

  const _Stepper({required this.currentStep});

  @override
  Widget build(BuildContext context) {
    final labels = ['Booking', 'Pembayaran', 'Konfirmasi'];
    return Row(
      children: List.generate(3, (index) {
        final number = index + 1;
        final active = currentStep >= number;
        return Expanded(
          child: Row(
            children: [
              if (index > 0)
                Expanded(
                  child: Container(
                    height: 2.h,
                    color: active
                        ? AppColors.primaryPurple
                        : const Color(0xFFE2E6F1),
                  ),
                ),
              Column(
                children: [
                  Container(
                    width: 26.w,
                    height: 26.w,
                    decoration: BoxDecoration(
                      color: active
                          ? AppColors.primaryPurple
                          : const Color(0xFFF7F8FC),
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: active
                            ? AppColors.primaryPurple
                            : const Color(0xFFD7DDEB),
                      ),
                    ),
                    child: Center(
                      child: currentStep > number
                          ? Icon(Icons.check_rounded,
                              color: Colors.white, size: 15.sp)
                          : Text(
                              '$number',
                              style: AppTextStyles.caption.copyWith(
                                color: active
                                    ? Colors.white
                                    : const Color(0xFF6B7280),
                                fontSize: 11.sp,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                    ),
                  ),
                  SizedBox(height: 6.h),
                  Text(
                    labels[index],
                    style: AppTextStyles.caption.copyWith(
                      color: active
                          ? AppColors.primaryPurple
                          : const Color(0xFF58617F),
                      fontSize: 10.sp,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
              if (index < 2)
                Expanded(
                  child: Container(
                    height: 2.h,
                    color: currentStep > number
                        ? AppColors.primaryPurple
                        : const Color(0xFFE2E6F1),
                  ),
                ),
            ],
          ),
        );
      }),
    );
  }
}

class _BookingStep extends StatelessWidget {
  const _BookingStep({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<BookingLayananBloc, BookingLayananState>(
      builder: (context, state) {
        return Column(
          children: [
            Expanded(
              child: ListView(
                padding: EdgeInsets.fromLTRB(18.w, 18.h, 18.w, 18.h),
                children: [
                  const _SectionTitle('Pilih Hewan'),
                  SizedBox(height: 10.h),
                  if (state.data.pets.isEmpty)
                    const _EmptyCard(
                      title: 'Belum ada hewan',
                      subtitle: 'Tambahkan hewan dulu dari menu Akun.',
                    )
                  else
                    ...state.data.pets.map(
                      (pet) => Padding(
                        padding: EdgeInsets.only(bottom: 10.h),
                        child: _PetTile(
                          pet: pet,
                          selected: state.selectedPetId == pet.id,
                          onTap: () => context
                              .read<BookingLayananBloc>()
                              .add(BookingLayananPetSelected(pet.id)),
                        ),
                      ),
                    ),
                  _GhostButton(
                    label: 'Tambah Hewan Baru',
                    icon: Icons.add_rounded,
                    onTap: () => context.go(RouteNames.home),
                  ),
                  SizedBox(height: 22.h),
                  const _SectionTitle('Pilih Layanan (Bisa lebih dari 1)'),
                  SizedBox(height: 10.h),
                  if (state.data.services.isEmpty)
                    const _EmptyCard(
                      title: 'Layanan belum tersedia',
                      subtitle: 'Admin belum menambahkan layanan grooming.',
                    )
                  else
                    ...state.data.services.map(
                      (service) => Padding(
                        padding: EdgeInsets.only(bottom: 10.h),
                        child: Column(
                          children: [
                            _ServiceTile(
                              service: service,
                              selected:
                                  state.selectedServiceIds.contains(service.id),
                              selectedRule: state.selectedPriceRuleFor(
                                service.id,
                              ),
                              onTap: () => context
                                  .read<BookingLayananBloc>()
                                  .add(
                                      BookingLayananServiceToggled(service.id)),
                            ),
                            if (state.selectedServiceIds.contains(service.id) &&
                                service.pricingType == 'by_coat' &&
                                service.prices.isNotEmpty) ...[
                              SizedBox(height: 8.h),
                              _CoatTypePicker(
                                service: service,
                                selectedRuleIndex:
                                    state.selectedPriceRuleIndexes[service.id],
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                  SizedBox(height: 12.h),
                  _GhostButton(
                    label: 'Tambah Layanan',
                    icon: Icons.add_rounded,
                    onTap: () {},
                  ),
                  SizedBox(height: 22.h),
                  const _SectionTitle('Antar Jemput'),
                  SizedBox(height: 10.h),
                  Row(
                    children: [
                      Expanded(
                        child: _ChoiceCard(
                          selected: state.deliveryMode == 'pickup',
                          icon: Icons.local_shipping_outlined,
                          title: 'Antar Jemput',
                          subtitle: 'Diantar ke lokasi Anda',
                          onTap: () => context.read<BookingLayananBloc>().add(
                                const BookingLayananDeliveryModeChanged(
                                  'pickup',
                                ),
                              ),
                        ),
                      ),
                      SizedBox(width: 10.w),
                      Expanded(
                        child: _ChoiceCard(
                          selected: state.deliveryMode == 'self',
                          icon: Icons.storefront_outlined,
                          title: 'Datang Sendiri',
                          subtitle: 'Anda datang ke store',
                          onTap: () => context.read<BookingLayananBloc>().add(
                                const BookingLayananDeliveryModeChanged('self'),
                              ),
                        ),
                      ),
                    ],
                  ),
                  if (state.deliveryMode == 'pickup') ...[
                    SizedBox(height: 16.h),
                    const _SectionTitle('Alamat Penjemputan'),
                    SizedBox(height: 10.h),
                    if (state.data.addresses.isEmpty)
                      const _EmptyCard(
                        title: 'Alamat belum tersedia',
                        subtitle: 'Tambahkan alamat dari menu Akun.',
                      )
                    else
                      _AddressTile(address: state.selectedAddress),
                  ],
                  SizedBox(height: 22.h),
                  const _SectionTitle('Jadwal'),
                  SizedBox(height: 10.h),
                  _ScheduleTile(bookingAt: state.bookingAt),
                  SizedBox(height: 16.h),
                  _NotesField(initialValue: state.notes),
                ],
              ),
            ),
            _BottomTotalBar(
              total: state.total,
              buttonLabel: 'Lanjut ke Pembayaran',
              onPressed: () {
                if (state.selectedPetId.isEmpty) {
                  _showSnack(context, 'Pilih hewan terlebih dahulu.');
                  return;
                }
                if (state.selectedServiceIds.isEmpty) {
                  _showSnack(context, 'Pilih minimal satu layanan.');
                  return;
                }
                if (state.hasMissingCoatType) {
                  _showSnack(context, 'Pilih tipe bulu terlebih dahulu.');
                  return;
                }
                if (state.deliveryMode == 'pickup' &&
                    state.selectedAddressId.isEmpty) {
                  _showSnack(context, 'Pilih alamat penjemputan.');
                  return;
                }
                context
                    .read<BookingLayananBloc>()
                    .add(const BookingLayananStepChanged(2));
              },
            ),
          ],
        );
      },
    );
  }
}

class _PaymentStep extends StatelessWidget {
  const _PaymentStep({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<BookingLayananBloc, BookingLayananState>(
      builder: (context, state) {
        return Column(
          children: [
            Expanded(
              child: ListView(
                padding: EdgeInsets.fromLTRB(18.w, 18.h, 18.w, 18.h),
                children: [
                  _SummaryCard(state: state),
                  SizedBox(height: 18.h),
                  const _SectionTitle('Metode Pembayaran'),
                  SizedBox(height: 10.h),
                  _PaymentMethodTile(
                    selected: state.paymentMethod == 'qris',
                    title: 'QRIS',
                    subtitle: 'Bayar mudah dengan semua aplikasi pembayaran',
                    icon: Icons.qr_code_2_rounded,
                    onTap: () => context.read<BookingLayananBloc>().add(
                          const BookingLayananPaymentChanged('qris'),
                        ),
                  ),
                  if (state.paymentMethod == 'qris') ...[
                    SizedBox(height: 12.h),
                    Container(
                      padding: EdgeInsets.all(16.w),
                      decoration: _cardDecoration(),
                      child: Column(
                        children: [
                          Text(
                            'Scan QR Code untuk pembayaran',
                            style: AppTextStyles.label.copyWith(
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          SizedBox(height: 12.h),
                          ClipRRect(
                            borderRadius: BorderRadius.circular(14.r),
                            child: Image.asset(
                              'assets/images/QRIS.jpeg',
                              width: 170.w,
                              height: 170.w,
                              fit: BoxFit.cover,
                              errorBuilder: (_, __, ___) => Container(
                                width: 170.w,
                                height: 170.w,
                                color: const Color(0xFFF2EEFF),
                                child: Icon(
                                  Icons.qr_code_2_rounded,
                                  color: AppColors.primaryPurple,
                                  size: 70.sp,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    SizedBox(height: 12.h),
                    _BookingPaymentProofPicker(path: state.paymentProofPath),
                  ],
                  SizedBox(height: 10.h),
                  _PaymentMethodTile(
                    selected: state.paymentMethod == 'cod',
                    title: 'COD (Bayar di Tempat)',
                    subtitle: 'Bayar saat layanan selesai',
                    icon: Icons.payments_outlined,
                    onTap: () => context.read<BookingLayananBloc>().add(
                          const BookingLayananPaymentChanged('cod'),
                        ),
                  ),
                  SizedBox(height: 14.h),
                  const _InfoBox(
                    icon: Icons.verified_user_rounded,
                    title: 'Pembayaran aman',
                    subtitle: 'Transaksi Anda dilindungi dengan enkripsi.',
                  ),
                ],
              ),
            ),
            _BottomTotalBar(
              total: state.total,
              buttonLabel:
                  state.isSubmitting ? 'Menyimpan...' : 'Bayar Sekarang',
              onPressed: state.isSubmitting ||
                      (state.paymentMethod == 'qris' &&
                          state.paymentProofPath.isEmpty)
                  ? null
                  : () => context
                      .read<BookingLayananBloc>()
                      .add(const BookingLayananSubmitted()),
            ),
          ],
        );
      },
    );
  }
}

class _BookingPaymentProofPicker extends StatelessWidget {
  final String path;

  const _BookingPaymentProofPicker({required this.path});

  Future<void> _pick(BuildContext context) async {
    final picker = ImagePicker();
    final image = await picker.pickImage(
      source: ImageSource.gallery,
      imageQuality: 80,
    );
    if (image == null || !context.mounted) return;
    context
        .read<BookingLayananBloc>()
        .add(BookingLayananPaymentProofChanged(image.path));
  }

  @override
  Widget build(BuildContext context) {
    final hasProof = path.isNotEmpty;
    return Container(
      padding: EdgeInsets.all(14.w),
      decoration: _cardDecoration(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Bukti Pembayaran',
            style: AppTextStyles.label.copyWith(fontWeight: FontWeight.w800),
          ),
          SizedBox(height: 6.h),
          Text(
            hasProof
                ? path.split('/').last
                : 'Upload bukti pembayaran sebelum bayar sekarang.',
            style: AppTextStyles.caption.copyWith(
              color:
                  hasProof ? const Color(0xFF16A34A) : const Color(0xFF8B95A7),
            ),
          ),
          SizedBox(height: 12.h),
          Row(
            children: [
              Expanded(
                child: _GhostButton(
                  label: hasProof ? 'Ganti Bukti' : 'Upload Bukti',
                  icon: Icons.upload_file_rounded,
                  onTap: () => _pick(context),
                ),
              ),
              if (hasProof) ...[
                SizedBox(width: 10.w),
                SizedBox(
                  width: 48.w,
                  height: 44.h,
                  child: OutlinedButton(
                    onPressed: () => context
                        .read<BookingLayananBloc>()
                        .add(const BookingLayananPaymentProofCleared()),
                    style: OutlinedButton.styleFrom(
                      padding: EdgeInsets.zero,
                      foregroundColor: const Color(0xFFEF4444),
                      side: const BorderSide(color: Color(0xFFFCA5A5)),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12.r),
                      ),
                    ),
                    child: Icon(Icons.close_rounded, size: 20.sp),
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

class _SuccessStep extends StatelessWidget {
  const _SuccessStep({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<BookingLayananBloc, BookingLayananState>(
      builder: (context, state) {
        final result = state.result;
        return ListView(
          padding: EdgeInsets.fromLTRB(18.w, 24.h, 18.w, 24.h),
          children: [
            Container(
              padding: EdgeInsets.all(22.w),
              decoration: _cardDecoration(),
              child: Column(
                children: [
                  Container(
                    width: 82.w,
                    height: 82.w,
                    decoration: const BoxDecoration(
                      color: Color(0xFFE4FBEF),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      Icons.check_rounded,
                      color: AppColors.success,
                      size: 44.sp,
                    ),
                  ),
                  SizedBox(height: 18.h),
                  Text(
                    'Booking Berhasil!',
                    style: AppTextStyles.h4.copyWith(
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  SizedBox(height: 6.h),
                  Text(
                    'Kami akan segera memproses pesanan Anda.',
                    textAlign: TextAlign.center,
                    style: AppTextStyles.bodySmall,
                  ),
                ],
              ),
            ),
            SizedBox(height: 16.h),
            Container(
              padding: EdgeInsets.all(16.w),
              decoration: _cardDecoration(),
              child: Column(
                children: [
                  _InfoRow('No. Booking', '#${result?.id ?? '-'}'),
                  _InfoRow('Hewan', result?.petName ?? '-'),
                  _InfoRow('Layanan', result?.service ?? '-'),
                  _InfoRow('Tanggal', _formatDate(result?.bookingAt)),
                  _InfoRow(
                    'Antar Jemput',
                    result?.deliveryMode == 'pickup' ? 'Ya' : 'Datang sendiri',
                  ),
                  _InfoRow(
                    'Metode Pembayaran',
                    (result?.paymentMethod ?? 'cod').toUpperCase(),
                    valueColor: AppColors.success,
                  ),
                  _InfoRow(
                    'Total Pembayaran',
                    _currency(result?.total ?? state.total),
                    valueColor: AppColors.primaryPurple,
                  ),
                ],
              ),
            ),
            SizedBox(height: 14.h),
            const _InfoBox(
              icon: Icons.notifications_active_outlined,
              title: 'Detail booking telah kami simpan',
              subtitle: 'Admin PawCare akan menerima notifikasi booking baru.',
            ),
            SizedBox(height: 18.h),
            _PrimaryButton(
              label: 'Lihat Pesanan Saya',
              onPressed: () => context.go(RouteNames.home),
            ),
            SizedBox(height: 10.h),
            _OutlineButton(
              label: 'Kembali ke Beranda',
              onPressed: () => context.go(RouteNames.home),
            ),
          ],
        );
      },
    );
  }
}

class _PetTile extends StatelessWidget {
  final BookingPet pet;
  final bool selected;
  final VoidCallback onTap;

  const _PetTile({
    required this.pet,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(14.r),
      onTap: onTap,
      child: Container(
        padding: EdgeInsets.all(12.w),
        decoration: _selectableDecoration(selected),
        child: Row(
          children: [
            _AvatarImage(path: pet.imagePath, icon: Icons.pets_rounded),
            SizedBox(width: 12.w),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          pet.name,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: AppTextStyles.label.copyWith(
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                      if (pet.isPrimary) ...[
                        SizedBox(width: 6.w),
                        const _TinyBadge('Utama'),
                      ],
                    ],
                  ),
                  Text(
                    pet.subtitle.isEmpty ? pet.species : pet.subtitle,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyles.caption,
                  ),
                ],
              ),
            ),
            Icon(
              selected
                  ? Icons.keyboard_arrow_up_rounded
                  : Icons.keyboard_arrow_down_rounded,
              color: const Color(0xFF4B557A),
            ),
          ],
        ),
      ),
    );
  }
}

class _ServiceTile extends StatelessWidget {
  final BookingServiceItem service;
  final bool selected;
  final BookingServicePriceRule? selectedRule;
  final VoidCallback onTap;

  const _ServiceTile({
    required this.service,
    required this.selected,
    required this.selectedRule,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(14.r),
      onTap: onTap,
      child: Container(
        padding: EdgeInsets.all(12.w),
        decoration: _selectableDecoration(selected),
        child: Row(
          children: [
            AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              width: 22.w,
              height: 22.w,
              decoration: BoxDecoration(
                color: selected ? AppColors.primaryPurple : Colors.white,
                borderRadius: BorderRadius.circular(6.r),
                border: Border.all(
                  color: selected
                      ? AppColors.primaryPurple
                      : const Color(0xFFD6DCEA),
                ),
              ),
              child: selected
                  ? Icon(Icons.check_rounded, size: 15.sp, color: Colors.white)
                  : null,
            ),
            SizedBox(width: 12.w),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    service.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyles.label.copyWith(
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  Text(
                    [
                      service.category,
                      '${selectedRule?.durationMinutes ?? service.durationMinutes} menit',
                      if (selectedRule != null) selectedRule!.label,
                    ].join(' • '),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyles.caption,
                  ),
                ],
              ),
            ),
            SizedBox(width: 8.w),
            Text(
              _currency(selectedRule?.price ?? service.startingPrice),
              style: AppTextStyles.label.copyWith(
                color: AppColors.primaryPurple,
                fontSize: 12.sp,
                fontWeight: FontWeight.w800,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _CoatTypePicker extends StatelessWidget {
  final BookingServiceItem service;
  final int? selectedRuleIndex;

  const _CoatTypePicker({
    required this.service,
    required this.selectedRuleIndex,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(12.w),
      decoration: _cardDecoration().copyWith(
        color: const Color(0xFFFCFBFF),
        border: Border.all(color: const Color(0xFFE4D8FF)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Tipe Bulu',
            style: AppTextStyles.caption.copyWith(
              color: AppColors.primaryPurple,
              fontWeight: FontWeight.w900,
            ),
          ),
          SizedBox(height: 8.h),
          ...service.prices.map(
            (rule) => Padding(
              padding: EdgeInsets.only(bottom: 8.h),
              child: _CoatTypeOption(
                rule: rule,
                selected: selectedRuleIndex == rule.index,
                onTap: () => context.read<BookingLayananBloc>().add(
                      BookingLayananPriceRuleSelected(
                        serviceId: service.id,
                        ruleIndex: rule.index,
                      ),
                    ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _CoatTypeOption extends StatelessWidget {
  final BookingServicePriceRule rule;
  final bool selected;
  final VoidCallback onTap;

  const _CoatTypeOption({
    required this.rule,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final subtitle = rule.condition.isNotEmpty
        ? rule.condition
        : rule.durationMinutes == null
            ? ''
            : '${rule.durationMinutes} menit';
    return InkWell(
      borderRadius: BorderRadius.circular(10.r),
      onTap: onTap,
      child: Container(
        padding: EdgeInsets.symmetric(horizontal: 10.w, vertical: 10.h),
        decoration: _selectableDecoration(selected).copyWith(
          borderRadius: BorderRadius.circular(10.r),
        ),
        child: Row(
          children: [
            Icon(
              selected
                  ? Icons.radio_button_checked_rounded
                  : Icons.radio_button_off_rounded,
              color:
                  selected ? AppColors.primaryPurple : const Color(0xFF9AA3B8),
              size: 20.sp,
            ),
            SizedBox(width: 10.w),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    rule.label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyles.label.copyWith(
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  if (subtitle.isNotEmpty)
                    Text(
                      subtitle,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: AppTextStyles.caption.copyWith(fontSize: 10.sp),
                    ),
                ],
              ),
            ),
            Text(
              _currency(rule.price),
              style: AppTextStyles.label.copyWith(
                color: AppColors.primaryPurple,
                fontSize: 12.sp,
                fontWeight: FontWeight.w900,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ChoiceCard extends StatelessWidget {
  final bool selected;
  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  const _ChoiceCard({
    required this.selected,
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(14.r),
      onTap: onTap,
      child: Container(
        constraints: BoxConstraints(minHeight: 86.h),
        padding: EdgeInsets.all(12.w),
        decoration: _selectableDecoration(selected),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: AppColors.primaryPurple, size: 22.sp),
            SizedBox(width: 8.w),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: AppTextStyles.bodySmall.copyWith(
                      color: AppColors.textPrimary,
                      fontSize: 11.sp,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  SizedBox(height: 2.h),
                  Text(
                    subtitle,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyles.caption.copyWith(fontSize: 9.5.sp),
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

class _AddressTile extends StatelessWidget {
  final BookingAddress? address;

  const _AddressTile({required this.address});

  @override
  Widget build(BuildContext context) {
    if (address == null) {
      return const _EmptyCard(
        title: 'Alamat belum dipilih',
        subtitle: 'Jadikan salah satu alamat sebagai alamat utama.',
      );
    }
    return Container(
      padding: EdgeInsets.all(14.w),
      decoration: _cardDecoration(),
      child: Row(
        children: [
          Container(
            width: 46.w,
            height: 46.w,
            decoration: BoxDecoration(
              color: const Color(0xFFF0E9FF),
              borderRadius: BorderRadius.circular(12.r),
            ),
            child: Icon(Icons.location_on_rounded,
                color: AppColors.primaryPurple, size: 22.sp),
          ),
          SizedBox(width: 12.w),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '${address!.label}${address!.isPrimary ? ' (Utama)' : ''}',
                  style: AppTextStyles.label.copyWith(
                    fontWeight: FontWeight.w800,
                  ),
                ),
                SizedBox(height: 3.h),
                Text(
                  address!.address,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: AppTextStyles.caption,
                ),
              ],
            ),
          ),
          const Icon(Icons.chevron_right_rounded, color: Color(0xFF4B557A)),
        ],
      ),
    );
  }
}

class _ScheduleTile extends StatelessWidget {
  final DateTime bookingAt;

  const _ScheduleTile({required this.bookingAt});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(14.r),
      onTap: () async {
        final date = await showDatePicker(
          context: context,
          initialDate: bookingAt.isBefore(DateTime.now())
              ? DateTime.now().add(const Duration(days: 1))
              : bookingAt,
          firstDate: DateTime.now(),
          lastDate: DateTime.now().add(const Duration(days: 180)),
        );
        if (date == null || !context.mounted) return;
        final time = await showTimePicker(
          context: context,
          initialTime: TimeOfDay.fromDateTime(bookingAt),
        );
        if (time == null || !context.mounted) return;
        context.read<BookingLayananBloc>().add(
              BookingLayananScheduleChanged(
                DateTime(
                    date.year, date.month, date.day, time.hour, time.minute),
              ),
            );
      },
      child: Container(
        padding: EdgeInsets.all(14.w),
        decoration: _cardDecoration(),
        child: Row(
          children: [
            Icon(Icons.calendar_month_rounded,
                color: AppColors.primaryPurple, size: 22.sp),
            SizedBox(width: 12.w),
            Expanded(
              child: Text(
                _formatDate(bookingAt.toIso8601String()),
                style: AppTextStyles.label.copyWith(
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
            const Icon(Icons.chevron_right_rounded, color: Color(0xFF4B557A)),
          ],
        ),
      ),
    );
  }
}

class _NotesField extends StatefulWidget {
  final String initialValue;

  const _NotesField({required this.initialValue});

  @override
  State<_NotesField> createState() => _NotesFieldState();
}

class _NotesFieldState extends State<_NotesField> {
  late final TextEditingController _controller;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController(text: widget.initialValue);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: _controller,
      minLines: 3,
      maxLines: 4,
      onChanged: (value) => context
          .read<BookingLayananBloc>()
          .add(BookingLayananNotesChanged(value)),
      decoration: InputDecoration(
        labelText: 'Catatan (Opsional)',
        hintText: 'Contoh: agak takut dryer, perlu ekstra hati-hati',
        filled: true,
        fillColor: Colors.white,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14.r),
          borderSide: const BorderSide(color: Color(0xFFE1E5F2)),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14.r),
          borderSide: const BorderSide(color: Color(0xFFE1E5F2)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14.r),
          borderSide: const BorderSide(color: AppColors.primaryPurple),
        ),
      ),
    );
  }
}

class _SummaryCard extends StatelessWidget {
  final BookingLayananState state;

  const _SummaryCard({required this.state});

  @override
  Widget build(BuildContext context) {
    final serviceText =
        state.selectedServices.map((item) => item.name).join(', ');
    return Container(
      padding: EdgeInsets.all(16.w),
      decoration: _cardDecoration(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _InfoRow('Hewan', state.selectedPet?.name ?? '-'),
          _InfoRow('Layanan (${state.selectedServices.length})', serviceText),
          _InfoRow(
            'Antar Jemput',
            state.deliveryMode == 'pickup' ? 'Ya' : 'Datang sendiri',
          ),
          _InfoRow('Jadwal', _formatDate(state.bookingAt.toIso8601String())),
          _InfoRow('Catatan', state.notes.isEmpty ? 'Tidak ada' : state.notes),
          Divider(height: 24.h),
          _InfoRow('Subtotal Layanan', _currency(state.servicesSubtotal)),
          _InfoRow('Biaya Antar Jemput', _currency(state.pickupFee)),
          _InfoRow(
            'Total Pembayaran',
            _currency(state.total),
            valueColor: AppColors.primaryPurple,
          ),
        ],
      ),
    );
  }
}

class _PaymentMethodTile extends StatelessWidget {
  final bool selected;
  final String title;
  final String subtitle;
  final IconData icon;
  final VoidCallback onTap;

  const _PaymentMethodTile({
    required this.selected,
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(14.r),
      onTap: onTap,
      child: Container(
        padding: EdgeInsets.all(14.w),
        decoration: _selectableDecoration(selected),
        child: Row(
          children: [
            Container(
              width: 46.w,
              height: 46.w,
              decoration: BoxDecoration(
                color: const Color(0xFFF0E9FF),
                borderRadius: BorderRadius.circular(10.r),
              ),
              child: Icon(icon, color: AppColors.primaryPurple, size: 23.sp),
            ),
            SizedBox(width: 12.w),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: AppTextStyles.label.copyWith(
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  Text(
                    subtitle,
                    style: AppTextStyles.caption.copyWith(fontSize: 10.5.sp),
                  ),
                ],
              ),
            ),
            Icon(
              selected
                  ? Icons.radio_button_checked_rounded
                  : Icons.radio_button_unchecked_rounded,
              color:
                  selected ? AppColors.primaryPurple : const Color(0xFFC7CEDD),
            ),
          ],
        ),
      ),
    );
  }
}

class _BottomTotalBar extends StatelessWidget {
  final int total;
  final String buttonLabel;
  final VoidCallback? onPressed;

  const _BottomTotalBar({
    required this.total,
    required this.buttonLabel,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.fromLTRB(18.w, 12.h, 18.w, 14.h),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF1B2140).withValues(alpha: 0.08),
            blurRadius: 18,
            offset: const Offset(0, -8),
          ),
        ],
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text('Total Estimasi', style: AppTextStyles.caption),
                Text(
                  _currency(total),
                  style: AppTextStyles.h4.copyWith(
                    color: AppColors.primaryPurple,
                    fontSize: 19.sp,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ],
            ),
          ),
          SizedBox(
            width: 180.w,
            child: _PrimaryButton(label: buttonLabel, onPressed: onPressed),
          ),
        ],
      ),
    );
  }
}

class _SectionTitle extends StatelessWidget {
  final String title;

  const _SectionTitle(this.title);

  @override
  Widget build(BuildContext context) {
    return Text(
      title,
      style: AppTextStyles.label.copyWith(
        fontWeight: FontWeight.w800,
        color: AppColors.textPrimary,
      ),
    );
  }
}

class _InfoRow extends StatelessWidget {
  final String label;
  final String value;
  final Color? valueColor;

  const _InfoRow(this.label, this.value, {this.valueColor});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(bottom: 10.h),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Text(label, style: AppTextStyles.bodySmall),
          ),
          SizedBox(width: 10.w),
          Expanded(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: AppTextStyles.bodySmall.copyWith(
                color: valueColor ?? AppColors.textPrimary,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _InfoBox extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;

  const _InfoBox({
    required this.icon,
    required this.title,
    required this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: const Color(0xFFF4EFFF),
        borderRadius: BorderRadius.circular(14.r),
      ),
      child: Row(
        children: [
          Icon(icon, color: AppColors.primaryPurple, size: 22.sp),
          SizedBox(width: 12.w),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: AppTextStyles.bodySmall.copyWith(
                    color: AppColors.primaryPurple,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                Text(
                  subtitle,
                  style: AppTextStyles.caption.copyWith(fontSize: 10.5.sp),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _EmptyCard extends StatelessWidget {
  final String title;
  final String subtitle;

  const _EmptyCard({required this.title, required this.subtitle});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.all(16.w),
      decoration: _cardDecoration(),
      child: Row(
        children: [
          Icon(Icons.info_outline_rounded,
              color: AppColors.primaryPurple, size: 22.sp),
          SizedBox(width: 10.w),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: AppTextStyles.label.copyWith(
                    fontWeight: FontWeight.w800,
                  ),
                ),
                Text(subtitle, style: AppTextStyles.caption),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _AvatarImage extends StatelessWidget {
  final String path;
  final IconData icon;

  const _AvatarImage({required this.path, required this.icon});

  @override
  Widget build(BuildContext context) {
    final imageUrl = AppConstants.publicAssetUrl(path);
    return ClipRRect(
      borderRadius: BorderRadius.circular(12.r),
      child: Container(
        width: 50.w,
        height: 50.w,
        color: const Color(0xFFF0E9FF),
        child: imageUrl.isNotEmpty
            ? Image.network(
                imageUrl,
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => Icon(
                  icon,
                  color: AppColors.primaryPurple,
                  size: 25.sp,
                ),
              )
            : Icon(icon, color: AppColors.primaryPurple, size: 25.sp),
      ),
    );
  }
}

class _TinyBadge extends StatelessWidget {
  final String label;

  const _TinyBadge(this.label);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.symmetric(horizontal: 7.w, vertical: 2.h),
      decoration: BoxDecoration(
        color: const Color(0xFFF0E9FF),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        label,
        style: AppTextStyles.caption.copyWith(
          color: AppColors.primaryPurple,
          fontSize: 9.sp,
          fontWeight: FontWeight.w800,
        ),
      ),
    );
  }
}

class _IconButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback onTap;

  const _IconButton({required this.icon, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(12.r),
      onTap: onTap,
      child: Container(
        width: 38.w,
        height: 38.w,
        alignment: Alignment.center,
        child: Icon(icon, color: AppColors.textPrimary, size: 20.sp),
      ),
    );
  }
}

class _PrimaryButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;

  const _PrimaryButton({required this.label, required this.onPressed});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 52.h,
      child: ElevatedButton(
        onPressed: onPressed,
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primaryPurple,
          disabledBackgroundColor: const Color(0xFFD7DDEB),
          foregroundColor: Colors.white,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12.r),
          ),
        ),
        child: Text(
          label,
          style: AppTextStyles.buttonSmall.copyWith(
            fontWeight: FontWeight.w800,
          ),
        ),
      ),
    );
  }
}

class _OutlineButton extends StatelessWidget {
  final String label;
  final VoidCallback onPressed;

  const _OutlineButton({required this.label, required this.onPressed});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 52.h,
      child: OutlinedButton(
        onPressed: onPressed,
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.primaryPurple,
          side: const BorderSide(color: AppColors.primaryPurple),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12.r),
          ),
        ),
        child: Text(
          label,
          style: AppTextStyles.buttonSmall.copyWith(
            color: AppColors.primaryPurple,
            fontWeight: FontWeight.w800,
          ),
        ),
      ),
    );
  }
}

class _GhostButton extends StatelessWidget {
  final String label;
  final IconData icon;
  final VoidCallback onTap;

  const _GhostButton({
    required this.label,
    required this.icon,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(12.r),
      onTap: onTap,
      child: Container(
        height: 44.h,
        decoration: BoxDecoration(
          color: const Color(0xFFF7F3FF),
          borderRadius: BorderRadius.circular(12.r),
          border: Border.all(color: const Color(0xFFD9CCFF)),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, color: AppColors.primaryPurple, size: 18.sp),
            SizedBox(width: 6.w),
            Text(
              label,
              style: AppTextStyles.bodySmall.copyWith(
                color: AppColors.primaryPurple,
                fontWeight: FontWeight.w800,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ErrorView extends StatelessWidget {
  final String message;

  const _ErrorView({required this.message});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: EdgeInsets.all(24.w),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.cloud_off_rounded,
                color: AppColors.primaryPurple, size: 46.sp),
            SizedBox(height: 12.h),
            Text(
              message.isEmpty ? 'Gagal memuat data booking.' : message,
              textAlign: TextAlign.center,
              style: AppTextStyles.bodyMedium,
            ),
            SizedBox(height: 16.h),
            _PrimaryButton(
              label: 'Coba Lagi',
              onPressed: () => context
                  .read<BookingLayananBloc>()
                  .add(const BookingLayananRequested()),
            ),
          ],
        ),
      ),
    );
  }
}

BoxDecoration _cardDecoration() {
  return BoxDecoration(
    color: Colors.white,
    borderRadius: BorderRadius.circular(16.r),
    border: Border.all(color: const Color(0xFFE1E5F2)),
    boxShadow: [
      BoxShadow(
        color: const Color(0xFF1B2140).withValues(alpha: 0.04),
        blurRadius: 16,
        offset: const Offset(0, 8),
      ),
    ],
  );
}

BoxDecoration _selectableDecoration(bool selected) {
  return BoxDecoration(
    color: selected ? const Color(0xFFF7F2FF) : Colors.white,
    borderRadius: BorderRadius.circular(14.r),
    border: Border.all(
      color: selected ? AppColors.primaryPurple : const Color(0xFFE1E5F2),
      width: selected ? 1.4 : 1,
    ),
    boxShadow: [
      BoxShadow(
        color: const Color(0xFF1B2140).withValues(alpha: 0.035),
        blurRadius: 12,
        offset: const Offset(0, 6),
      ),
    ],
  );
}

String _currency(int value) {
  final text = value.toString().replaceAllMapped(
        RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
        (match) => '${match[1]}.',
      );
  return 'Rp $text';
}

String _formatDate(String? value) {
  final date = DateTime.tryParse(value ?? '') ?? DateTime.now();
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  final minute = date.minute.toString().padLeft(2, '0');
  return '${date.day} ${months[date.month - 1]} ${date.year}, ${date.hour}.$minute';
}

void _showSnack(BuildContext context, String message) {
  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
}
