import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'package:pawcare/core/injector.dart';
import 'package:pawcare/core/router/route_names.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';
import 'package:pawcare/features/checkout/domain/entities/checkout.dart';
import 'package:pawcare/features/checkout/presentation/bloc/checkout_bloc.dart';

class CheckoutPage extends StatelessWidget {
  const CheckoutPage({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (_) => getIt<CheckoutBloc>()..add(const CheckoutRequested()),
      child: const _CheckoutView(),
    );
  }
}

class _CheckoutView extends StatelessWidget {
  const _CheckoutView();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: ColoredBox(
          color: const Color(0xFFFBFAFF),
          child: BlocConsumer<CheckoutBloc, CheckoutState>(
            listener: (context, state) {
              if (state.status == CheckoutStatus.failure &&
                  state.errorMessage.isNotEmpty) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text(state.errorMessage)),
                );
              }
            },
            builder: (context, state) {
              if (state.status == CheckoutStatus.loading ||
                  state.status == CheckoutStatus.initial) {
                return const Center(
                  child:
                      CircularProgressIndicator(color: AppColors.primaryPurple),
                );
              }

              final data = state.data;
              if (data == null) {
                return _EmptyCheckout(message: state.errorMessage);
              }

              return Column(
                children: [
                  _Header(step: state.step),
                  Expanded(
                    child: AnimatedSwitcher(
                      duration: const Duration(milliseconds: 240),
                      child: SingleChildScrollView(
                        key: ValueKey(state.step),
                        padding: EdgeInsets.fromLTRB(22.w, 18.h, 22.w, 26.h),
                        child: state.step == 1
                            ? _ShippingStep(data: data)
                            : state.step == 2
                                ? _PaymentStep(state: state, data: data)
                                : _ConfirmationStep(
                                    data: data,
                                    order: state.order,
                                  ),
                      ),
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
      padding: EdgeInsets.fromLTRB(18.w, 14.h, 18.w, 12.h),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.96),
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
          Row(
            children: [
              IconButton(
                onPressed: () {
                  if (step > 1) {
                    context.read<CheckoutBloc>().add(
                          CheckoutStepChanged(step - 1),
                        );
                  } else {
                    context.pop();
                  }
                },
                icon: const Icon(Icons.arrow_back_ios_new_rounded),
              ),
              SizedBox(width: 4.w),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Checkout', style: AppTextStyles.h4),
                  Text(
                    'Selesaikan pesanan Anda',
                    style: AppTextStyles.caption.copyWith(
                      color: const Color(0xFF56617F),
                    ),
                  ),
                ],
              ),
            ],
          ),
          SizedBox(height: 20.h),
          _Stepper(step: step),
        ],
      ),
    );
  }
}

class _Stepper extends StatelessWidget {
  final int step;

  const _Stepper({required this.step});

  @override
  Widget build(BuildContext context) {
    final labels = ['Pengiriman', 'Pembayaran', 'Konfirmasi'];
    return Row(
      children: List.generate(3, (index) {
        final number = index + 1;
        final active = number <= step;
        final done = number < step;
        return Expanded(
          child: Row(
            children: [
              Expanded(
                child: Column(
                  children: [
                    Row(
                      children: [
                        if (index > 0)
                          Expanded(
                            child: Container(
                              height: 2.h,
                              color: active
                                  ? AppColors.primaryPurple
                                  : const Color(0xFFDDE2EF),
                            ),
                          ),
                        Container(
                          width: 28.w,
                          height: 28.w,
                          decoration: BoxDecoration(
                            gradient: active ? AppColors.primaryGradient : null,
                            color: active ? null : Colors.white,
                            shape: BoxShape.circle,
                            border: Border.all(
                              color: active
                                  ? AppColors.primaryPurple
                                  : const Color(0xFFD5DBEA),
                            ),
                          ),
                          child: Center(
                            child: done
                                ? Icon(Icons.check_rounded,
                                    color: Colors.white, size: 17.sp)
                                : Text(
                                    '$number',
                                    style: AppTextStyles.caption.copyWith(
                                      color: active
                                          ? Colors.white
                                          : const Color(0xFF56617F),
                                      fontWeight: FontWeight.w800,
                                    ),
                                  ),
                          ),
                        ),
                        if (index < 2)
                          Expanded(
                            child: Container(
                              height: 2.h,
                              color: number < step
                                  ? AppColors.primaryPurple
                                  : const Color(0xFFDDE2EF),
                            ),
                          ),
                      ],
                    ),
                    SizedBox(height: 8.h),
                    Text(
                      labels[index],
                      style: AppTextStyles.caption.copyWith(
                        fontSize: 10.5.sp,
                        color: active
                            ? AppColors.primaryPurple
                            : const Color(0xFF56617F),
                        fontWeight: active ? FontWeight.w800 : FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        );
      }),
    );
  }
}

class _ShippingStep extends StatelessWidget {
  final CheckoutData data;

  const _ShippingStep({required this.data});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        _AddressCard(data: data),
        SizedBox(height: 16.h),
        _SummaryCard(data: data),
        SizedBox(height: 36.h),
        _PrimaryButton(
          label: 'Lanjut ke Pembayaran',
          enabled: data.hasItems && data.hasAddress,
          onTap: () => context.read<CheckoutBloc>().add(
                const CheckoutStepChanged(2),
              ),
        ),
      ],
    );
  }
}

class _PaymentStep extends StatelessWidget {
  final CheckoutState state;
  final CheckoutData data;

  const _PaymentStep({required this.state, required this.data});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        _SummaryCard(data: data, compact: true),
        SizedBox(height: 20.h),
        Align(
          alignment: Alignment.centerLeft,
          child: Text('Metode Pembayaran', style: AppTextStyles.h5),
        ),
        SizedBox(height: 12.h),
        _PaymentMethodTile(
          selected: state.paymentMethod == 'qris',
          icon: Icons.qr_code_rounded,
          title: 'QRIS',
          subtitle: 'Bayar mudah dengan semua aplikasi pembayaran QRIS',
          onTap: () => context.read<CheckoutBloc>().add(
                const CheckoutPaymentMethodChanged('qris'),
              ),
        ),
        if (state.paymentMethod == 'qris') ...[
          SizedBox(height: 12.h),
          _QrisPreview(),
          SizedBox(height: 12.h),
          _PaymentProofPicker(path: state.paymentProofPath),
        ],
        SizedBox(height: 12.h),
        _PaymentMethodTile(
          selected: state.paymentMethod == 'cod',
          icon: Icons.payments_outlined,
          title: 'COD (Bayar di Tempat)',
          subtitle: 'Bayar saat pesanan diterima',
          onTap: () => context.read<CheckoutBloc>().add(
                const CheckoutPaymentMethodChanged('cod'),
              ),
        ),
        SizedBox(height: 16.h),
        _SecurePaymentInfo(),
        SizedBox(height: 28.h),
        if (state.errorMessage.isNotEmpty) ...[
          Text(
            state.errorMessage,
            textAlign: TextAlign.center,
            style: AppTextStyles.caption.copyWith(
              color: Colors.redAccent,
              fontWeight: FontWeight.w700,
            ),
          ),
          SizedBox(height: 10.h),
        ],
        _PrimaryButton(
          label: state.isSubmitting
              ? 'Memproses...'
              : state.paymentMethod == 'qris'
                  ? 'Bayar Sekarang'
                  : 'Bayar Sekarang',
          enabled: !state.isSubmitting &&
              (state.paymentMethod != 'qris' ||
                  state.paymentProofPath.isNotEmpty),
          onTap: () =>
              context.read<CheckoutBloc>().add(const CheckoutSubmitted()),
        ),
      ],
    );
  }
}

class _ConfirmationStep extends StatelessWidget {
  final CheckoutData data;
  final CheckoutOrder? order;

  const _ConfirmationStep({required this.data, required this.order});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SizedBox(height: 8.h),
        Container(
          width: 76.w,
          height: 76.w,
          decoration: const BoxDecoration(
            color: Color(0xFFE2F8EA),
            shape: BoxShape.circle,
          ),
          child:
              Icon(Icons.check_rounded, color: AppColors.success, size: 42.sp),
        ),
        SizedBox(height: 20.h),
        Text('Pesanan Berhasil!', style: AppTextStyles.h4),
        SizedBox(height: 8.h),
        Text(
          'Terima kasih, pesanan Anda telah kami terima.\nKami akan segera memproses pesanan Anda.',
          textAlign: TextAlign.center,
          style: AppTextStyles.caption.copyWith(color: const Color(0xFF56617F)),
        ),
        SizedBox(height: 24.h),
        _OrderResultCard(order: order, fallbackTotal: data.total),
        SizedBox(height: 16.h),
        _InfoNotice(),
        SizedBox(height: 26.h),
        _PrimaryButton(
          label: 'Lihat Pesanan Saya',
          onTap: () => context.go(RouteNames.orders),
        ),
        SizedBox(height: 12.h),
        _OutlineButton(
          label: 'Belanja Lagi',
          onTap: () => context.go(RouteNames.home),
        ),
      ],
    );
  }
}

class _AddressCard extends StatelessWidget {
  final CheckoutData data;

  const _AddressCard({required this.data});

  @override
  Widget build(BuildContext context) {
    final address = data.address;
    return _Card(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                  child: Text('Alamat Pengiriman', style: AppTextStyles.h5)),
              TextButton(
                onPressed: () => context.go(RouteNames.home),
                child: const Text('Ubah'),
              ),
            ],
          ),
          SizedBox(height: 14.h),
          if (address == null)
            const _WarningBox(
              title: 'Alamat utama belum tersedia',
              subtitle: 'Tambahkan alamat utama di menu Akun dulu ya bro.',
            )
          else
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const _SoftSquare(icon: Icons.location_on_rounded),
                SizedBox(width: 12.w),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${address.label}${address.isPrimary ? ' (Utama)' : ''}',
                        style: AppTextStyles.label.copyWith(
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      SizedBox(height: 2.h),
                      Text(
                        '${address.receiverName} | ${address.receiverPhone}',
                        style: AppTextStyles.caption.copyWith(
                          color: const Color(0xFF172055),
                        ),
                      ),
                      SizedBox(height: 3.h),
                      Text(
                        address.address,
                        style: AppTextStyles.caption.copyWith(
                          color: const Color(0xFF172055),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          SizedBox(height: 16.h),
          Container(
            padding: EdgeInsets.all(12.w),
            decoration: BoxDecoration(
              color: const Color(0xFFF7F8FC),
              borderRadius: BorderRadius.circular(12.r),
            ),
            child: Row(
              children: [
                Icon(Icons.local_shipping_outlined,
                    color: AppColors.primaryPurple, size: 22.sp),
                SizedBox(width: 12.w),
                Expanded(
                  child: Text(
                    'Pengiriman Reguler (2-3 hari kerja)',
                    style: AppTextStyles.caption.copyWith(
                      color: const Color(0xFF172055),
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
                Text(
                  data.shippingFee == 0 ? 'Gratis' : _rupiah(data.shippingFee),
                  style: AppTextStyles.caption.copyWith(
                    color: data.shippingFee == 0
                        ? AppColors.success
                        : AppColors.primaryPurple,
                    fontWeight: FontWeight.w800,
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

class _SummaryCard extends StatelessWidget {
  final CheckoutData data;
  final bool compact;

  const _SummaryCard({required this.data, this.compact = false});

  @override
  Widget build(BuildContext context) {
    return _Card(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                  child: Text('Ringkasan Pesanan', style: AppTextStyles.h5)),
              if (compact)
                Text('Lihat Detail',
                    style: AppTextStyles.link.copyWith(fontSize: 12.sp)),
            ],
          ),
          SizedBox(height: 16.h),
          _SummaryRow(
              'Subtotal (${data.items.length} produk)', _rupiah(data.subtotal)),
          SizedBox(height: 10.h),
          _SummaryRow(
            'Ongkos Kirim',
            data.shippingFee == 0 ? 'Gratis' : _rupiah(data.shippingFee),
            valueColor: data.shippingFee == 0 ? AppColors.success : null,
          ),
          SizedBox(height: 10.h),
          const _SummaryRow('Diskon', '- Rp 0', valueColor: AppColors.success),
          Padding(
            padding: EdgeInsets.symmetric(vertical: 14.h),
            child: const Divider(height: 1),
          ),
          Row(
            children: [
              Expanded(
                child: Text(
                  compact ? 'Total Pembayaran' : 'Total Pembayaran',
                  style:
                      AppTextStyles.label.copyWith(fontWeight: FontWeight.w800),
                ),
              ),
              Text(
                _rupiah(data.total),
                style:
                    AppTextStyles.h4.copyWith(color: AppColors.primaryPurple),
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

  const _SummaryRow(this.label, this.value, {this.valueColor});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text(
            label,
            style:
                AppTextStyles.caption.copyWith(color: const Color(0xFF172055)),
          ),
        ),
        Text(
          value,
          style: AppTextStyles.caption.copyWith(
            color: valueColor ?? const Color(0xFF172055),
            fontWeight: FontWeight.w700,
          ),
        ),
      ],
    );
  }
}

class _PaymentMethodTile extends StatelessWidget {
  final bool selected;
  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  const _PaymentMethodTile({
    required this.selected,
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12.r),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        padding: EdgeInsets.all(12.w),
        decoration: BoxDecoration(
          color: selected ? const Color(0xFFFBF8FF) : Colors.white,
          borderRadius: BorderRadius.circular(12.r),
          border: Border.all(
            color: selected ? AppColors.primaryPurple : const Color(0xFFDDE2EF),
          ),
        ),
        child: Row(
          children: [
            _SoftSquare(icon: icon, size: 48),
            SizedBox(width: 12.w),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title,
                      style: AppTextStyles.label
                          .copyWith(fontWeight: FontWeight.w800)),
                  SizedBox(height: 2.h),
                  Text(subtitle, style: AppTextStyles.caption),
                ],
              ),
            ),
            Container(
              width: 22.w,
              height: 22.w,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                border: Border.all(
                  color: selected
                      ? AppColors.primaryPurple
                      : const Color(0xFFC8D0E0),
                  width: 2,
                ),
              ),
              child: selected
                  ? Center(
                      child: Container(
                        width: 10.w,
                        height: 10.w,
                        decoration: const BoxDecoration(
                          color: AppColors.primaryPurple,
                          shape: BoxShape.circle,
                        ),
                      ),
                    )
                  : null,
            ),
          ],
        ),
      ),
    );
  }
}

class _QrisPreview extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14.r),
        border: Border.all(color: const Color(0xFFE4D8FF)),
      ),
      child: Column(
        children: [
          Text(
            'Scan QRIS untuk pembayaran',
            style: AppTextStyles.label.copyWith(fontWeight: FontWeight.w800),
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
        ],
      ),
    );
  }
}

class _PaymentProofPicker extends StatelessWidget {
  final String path;

  const _PaymentProofPicker({required this.path});

  @override
  Widget build(BuildContext context) {
    final hasFile = path.isNotEmpty;
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(12.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14.r),
        border: Border.all(color: const Color(0xFFE4D8FF)),
      ),
      child: Row(
        children: [
          Container(
            width: 52.w,
            height: 52.w,
            decoration: BoxDecoration(
              color: const Color(0xFFF3F1FF),
              borderRadius: BorderRadius.circular(12.r),
            ),
            child: Icon(
              hasFile ? Icons.image_rounded : Icons.upload_file_rounded,
              color: AppColors.primaryPurple,
              size: 24.sp,
            ),
          ),
          SizedBox(width: 12.w),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  hasFile
                      ? 'Bukti transfer siap diunggah'
                      : 'Upload bukti transfer',
                  style: AppTextStyles.label.copyWith(
                    color: const Color(0xFF111827),
                    fontWeight: FontWeight.w900,
                  ),
                ),
                SizedBox(height: 4.h),
                Text(
                  hasFile
                      ? path.split('/').last
                      : 'Format JPG, PNG, atau WebP maksimal 2MB.',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTextStyles.caption.copyWith(
                    color: const Color(0xFF6B7280),
                  ),
                ),
              ],
            ),
          ),
          if (hasFile)
            IconButton(
              onPressed: () => context
                  .read<CheckoutBloc>()
                  .add(const CheckoutPaymentProofCleared()),
              icon: Icon(
                Icons.close_rounded,
                color: const Color(0xFFEF4444),
                size: 20.sp,
              ),
            )
          else
            TextButton(
              onPressed: () async {
                final picker = ImagePicker();
                final image = await picker.pickImage(
                  source: ImageSource.gallery,
                  imageQuality: 82,
                  maxWidth: 1600,
                );
                if (image == null || !context.mounted) return;
                context
                    .read<CheckoutBloc>()
                    .add(CheckoutPaymentProofChanged(image.path));
              },
              child: Text(
                'Pilih',
                style: AppTextStyles.caption.copyWith(
                  color: AppColors.primaryPurple,
                  fontWeight: FontWeight.w900,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _OrderResultCard extends StatelessWidget {
  final CheckoutOrder? order;
  final int fallbackTotal;

  const _OrderResultCard({required this.order, required this.fallbackTotal});

  @override
  Widget build(BuildContext context) {
    return _Card(
      child: Column(
        children: [
          _SummaryRow('No. Pesanan', order?.invoiceNo ?? '-'),
          SizedBox(height: 16.h),
          _SummaryRow('Tanggal', _formatDate(order?.date)),
          SizedBox(height: 16.h),
          _SummaryRow(
            'Metode Pembayaran',
            (order?.paymentMethod ?? 'qris').toUpperCase(),
            valueColor: AppColors.success,
          ),
          SizedBox(height: 16.h),
          _SummaryRow(
            'Total Pembayaran',
            _rupiah(order?.total ?? fallbackTotal),
            valueColor: AppColors.primaryPurple,
          ),
        ],
      ),
    );
  }
}

class _Card extends StatelessWidget {
  final Widget child;

  const _Card({required this.child});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(16.w),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14.r),
        border: Border.all(color: const Color(0xFFDDE2EF)),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF18214D).withValues(alpha: 0.04),
            blurRadius: 16,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: child,
    );
  }
}

class _PrimaryButton extends StatelessWidget {
  final String label;
  final VoidCallback onTap;
  final bool enabled;

  const _PrimaryButton({
    required this.label,
    required this.onTap,
    this.enabled = true,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 52.h,
      child: ElevatedButton(
        onPressed: enabled ? onTap : null,
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primaryPurple,
          disabledBackgroundColor: const Color(0xFFD8DDEF),
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(10.r)),
          elevation: enabled ? 12 : 0,
          shadowColor: AppColors.primaryPurple.withValues(alpha: 0.28),
        ),
        child: Text(label, style: AppTextStyles.button),
      ),
    );
  }
}

class _OutlineButton extends StatelessWidget {
  final String label;
  final VoidCallback onTap;

  const _OutlineButton({required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 52.h,
      child: OutlinedButton(
        onPressed: onTap,
        style: OutlinedButton.styleFrom(
          side: const BorderSide(color: AppColors.primaryPurple),
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(10.r)),
        ),
        child: Text(
          label,
          style: AppTextStyles.button.copyWith(color: AppColors.primaryPurple),
        ),
      ),
    );
  }
}

class _SoftSquare extends StatelessWidget {
  final IconData icon;
  final double size;

  const _SoftSquare({required this.icon, this.size = 42});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size.w,
      height: size.w,
      decoration: BoxDecoration(
        color: AppColors.softPurple,
        borderRadius: BorderRadius.circular(10.r),
      ),
      child: Icon(icon, color: AppColors.primaryPurple, size: (size * 0.5).sp),
    );
  }
}

class _SecurePaymentInfo extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: AppColors.softPurple.withValues(alpha: 0.55),
        borderRadius: BorderRadius.circular(12.r),
      ),
      child: Row(
        children: [
          Icon(Icons.verified_user_rounded,
              color: AppColors.primaryPurple, size: 20.sp),
          SizedBox(width: 10.w),
          Expanded(
            child: Text(
              'Pembayaran aman\nTransaksi Anda dilindungi dengan enkripsi terbaik.',
              style: AppTextStyles.caption
                  .copyWith(color: const Color(0xFF56617F)),
            ),
          ),
        ],
      ),
    );
  }
}

class _InfoNotice extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: AppColors.softPurple.withValues(alpha: 0.55),
        borderRadius: BorderRadius.circular(12.r),
      ),
      child: Row(
        children: [
          Icon(Icons.notifications_none_rounded,
              color: AppColors.primaryPurple, size: 22.sp),
          SizedBox(width: 10.w),
          Expanded(
            child: Text(
              'Kami telah mengirimkan detail pesanan ke email Anda. Silakan cek email untuk informasi lebih lanjut.',
              style: AppTextStyles.caption
                  .copyWith(color: const Color(0xFF56617F)),
            ),
          ),
        ],
      ),
    );
  }
}

class _WarningBox extends StatelessWidget {
  final String title;
  final String subtitle;

  const _WarningBox({required this.title, required this.subtitle});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.all(14.w),
      decoration: BoxDecoration(
        color: const Color(0xFFFFF8E8),
        borderRadius: BorderRadius.circular(12.r),
        border: Border.all(color: const Color(0xFFFFE4AD)),
      ),
      child: Row(
        children: [
          Icon(Icons.info_outline_rounded,
              color: AppColors.warning, size: 22.sp),
          SizedBox(width: 10.w),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title,
                    style: AppTextStyles.label
                        .copyWith(fontWeight: FontWeight.w800)),
                SizedBox(height: 2.h),
                Text(subtitle, style: AppTextStyles.caption),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _EmptyCheckout extends StatelessWidget {
  final String message;

  const _EmptyCheckout({required this.message});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: EdgeInsets.all(24.w),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.shopping_bag_outlined,
                size: 70.sp, color: const Color(0xFFB6BCD2)),
            SizedBox(height: 16.h),
            Text('Checkout belum siap', style: AppTextStyles.h4),
            SizedBox(height: 8.h),
            Text(
              message.isEmpty
                  ? 'Pilih produk dari keranjang terlebih dahulu.'
                  : message,
              textAlign: TextAlign.center,
              style: AppTextStyles.caption,
            ),
            SizedBox(height: 20.h),
            _PrimaryButton(
              label: 'Kembali ke Keranjang',
              onTap: () => context.go(RouteNames.cart),
            ),
          ],
        ),
      ),
    );
  }
}

String _rupiah(int value) {
  return NumberFormat.currency(
    locale: 'id_ID',
    symbol: 'Rp ',
    decimalDigits: 0,
  ).format(value);
}

String _formatDate(String? value) {
  final date = DateTime.tryParse(value ?? '');
  if (date == null) return '-';
  return DateFormat('dd MMM yyyy, HH:mm', 'id_ID').format(date.toLocal());
}
