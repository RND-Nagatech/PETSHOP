import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:pawcare/core/injector.dart';
import 'package:pawcare/core/router/route_names.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';
import 'package:pawcare/features/akun/domain/entities/akun.dart';
import 'package:pawcare/features/akun/presentation/bloc/akun_bloc.dart';
import 'package:pawcare/features/akun/presentation/pages/pick_address_map_page.dart';

class AkunPage extends StatelessWidget {
  final bool embedded;
  final VoidCallback? onOpenOrders;

  const AkunPage({
    super.key,
    this.embedded = false,
    this.onOpenOrders,
  });

  @override
  Widget build(BuildContext context) {
    final body = BlocProvider(
      create: (_) => getIt<AkunBloc>()..add(const AkunRequested()),
      child: _AkunView(embedded: embedded, onOpenOrders: onOpenOrders),
    );

    if (embedded) return body;
    return Scaffold(backgroundColor: Colors.white, body: body);
  }
}

class _AkunView extends StatelessWidget {
  final bool embedded;
  final VoidCallback? onOpenOrders;

  const _AkunView({required this.embedded, this.onOpenOrders});

  @override
  Widget build(BuildContext context) {
    return BlocConsumer<AkunBloc, AkunState>(
      listenWhen: (previous, current) => current is AkunLoggedOutState,
      listener: (context, state) => context.go(RouteNames.login),
      builder: (context, state) {
        final data = state.data;
        return SafeArea(
          bottom: false,
          child: ColoredBox(
            color: const Color(0xFFFBFAFF),
            child: Column(
              children: [
                Container(
                  width: double.infinity,
                  padding: EdgeInsets.fromLTRB(20.w, 18.h, 20.w, 16.h),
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
                  child: _Header(),
                ),
                Expanded(
                  child: RefreshIndicator(
                    color: AppColors.primaryPurple,
                    onRefresh: () async {
                      context.read<AkunBloc>().add(const AkunRequested());
                    },
                    child: CustomScrollView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      slivers: [
                        SliverToBoxAdapter(
                          child: Padding(
                            padding:
                                EdgeInsets.fromLTRB(20.w, 18.h, 20.w, 120.h),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                if (state is AkunLoading)
                                  const _LoadingCard()
                                else ...[
                                  _ProfileCard(data: data),
                                  SizedBox(height: 14.h),
                                  _SummaryCard(data: data),
                                  SizedBox(height: 22.h),
                                  const _SectionTitle('Pesanan Saya'),
                                  SizedBox(height: 10.h),
                                  _MenuGroup(
                                    children: [
                                      _MenuTile(
                                        icon: Icons.receipt_long_rounded,
                                        title: 'Pesanan Saya',
                                        subtitle:
                                            'Lihat ${data.summary.orderCount} pesanan dan statusnya',
                                        onTap: onOpenOrders,
                                      ),
                                      _MenuTile(
                                        icon: Icons.calendar_month_rounded,
                                        title: 'Booking Saya',
                                        subtitle:
                                            'Lihat ${data.summary.bookingCount} booking grooming',
                                        onTap: () => context
                                            .push(RouteNames.lihatBooking),
                                      ),
                                    ],
                                  ),
                                  SizedBox(height: 22.h),
                                  const _SectionTitle('Akun & Lainnya'),
                                  SizedBox(height: 10.h),
                                  _MenuGroup(
                                    children: [
                                      _MenuTile(
                                        icon: Icons.person_outline_rounded,
                                        title: 'Informasi Akun',
                                        subtitle:
                                            'Lihat dan edit informasi akun',
                                        onTap: () =>
                                            _showProfileSheet(context, data),
                                      ),
                                      _MenuTile(
                                        icon: Icons.pets_rounded,
                                        title: 'Hewan Peliharaan Saya',
                                        subtitle:
                                            'Kelola ${data.summary.petCount} profil hewan peliharaan',
                                        onTap: () =>
                                            _showPetsSheet(context, data),
                                      ),
                                      _MenuTile(
                                        icon: Icons.location_on_outlined,
                                        title: 'Alamat Saya',
                                        subtitle: _addressSubtitle(data),
                                        onTap: () =>
                                            _showAddressSheet(context, data),
                                      ),
                                      const _MenuTile(
                                        icon: Icons.lock_outline_rounded,
                                        title: 'Keamanan & Privasi',
                                        subtitle: 'Kelola keamanan akun Anda',
                                      ),
                                      const _MenuTile(
                                        icon: Icons.support_agent_rounded,
                                        title: 'Pusat Bantuan',
                                        subtitle: 'FAQ dan bantuan lainnya',
                                      ),
                                      _MenuTile(
                                        icon: Icons.logout_rounded,
                                        title: 'Keluar',
                                        subtitle: 'Keluar dari akun Anda',
                                        danger: true,
                                        onTap: () => _confirmLogout(context),
                                      ),
                                    ],
                                  ),
                                  if (state is AkunError) ...[
                                    SizedBox(height: 14.h),
                                    _InlineError(message: state.message),
                                  ],
                                ],
                              ],
                            ),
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
      },
    );
  }

  String _addressSubtitle(AkunData data) {
    final customer = data.customer;
    final primary = customer?.primaryAddress;
    final addressText = primary?.address ?? customer?.address ?? '';
    if (customer == null || addressText.isEmpty) {
      return 'Kelola alamat pengiriman Anda';
    }
    final quote = data.deliveryQuote;
    if (quote == null) return addressText;
    return quote.isFree
        ? '$addressText • Ongkir gratis'
        : '$addressText • Ongkir ${_rupiah(quote.fee)}';
  }
}

class _Header extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Akun Saya',
                style: AppTextStyles.h3.copyWith(
                  fontSize: 26.sp,
                  fontWeight: FontWeight.w900,
                  color: const Color(0xFF111827),
                ),
              ),
              SizedBox(height: 4.h),
              Text(
                'Kelola informasi akun dan hewan kamu di sini',
                style: AppTextStyles.bodySmall.copyWith(
                  color: const Color(0xFF526086),
                  fontSize: 13.sp,
                ),
              ),
            ],
          ),
        ),
        const _IconCircle(icon: Icons.notifications_none_rounded, badge: '3'),
        SizedBox(width: 10.w),
        const _IconCircle(icon: Icons.settings_outlined),
      ],
    );
  }
}

class _ProfileCard extends StatelessWidget {
  final AkunData data;
  const _ProfileCard({required this.data});

  @override
  Widget build(BuildContext context) {
    final user = data.user;
    final displayName =
        user.displayName.isEmpty ? 'PawCare User' : user.displayName;
    return Container(
      padding: EdgeInsets.all(16.w),
      decoration: _cardDecoration(
          borderColor: AppColors.primaryPurple.withValues(alpha: 0.22)),
      child: Row(
        children: [
          Container(
            width: 70.w,
            height: 70.w,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFFEFE8FF), Color(0xFFFFFFFF)],
              ),
              shape: BoxShape.circle,
              border: Border.all(
                  color: AppColors.primaryPurple.withValues(alpha: 0.16)),
            ),
            child: Text(
              user.initials,
              style: AppTextStyles.h4.copyWith(
                color: AppColors.primaryPurple,
                fontWeight: FontWeight.w900,
              ),
            ),
          ),
          SizedBox(width: 14.w),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Flexible(
                      child: Text(
                        displayName,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTextStyles.h5.copyWith(
                          fontSize: 18.sp,
                          fontWeight: FontWeight.w900,
                          color: const Color(0xFF111827),
                        ),
                      ),
                    ),
                    SizedBox(width: 8.w),
                    GestureDetector(
                      onTap: () => _showProfileSheet(context, data),
                      child: Container(
                        padding: EdgeInsets.symmetric(
                            horizontal: 10.w, vertical: 6.h),
                        decoration: BoxDecoration(
                          color: AppColors.softPurple,
                          borderRadius: BorderRadius.circular(999),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(Icons.edit_rounded,
                                size: 13.sp, color: AppColors.primaryPurple),
                            SizedBox(width: 4.w),
                            Text(
                              'Edit',
                              style: AppTextStyles.caption.copyWith(
                                color: AppColors.primaryPurple,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                SizedBox(height: 10.h),
                _ProfileInfo(
                    icon: Icons.phone_rounded,
                    text: user.phone.isEmpty ? '-' : user.phone),
                SizedBox(height: 5.h),
                _ProfileInfo(
                    icon: Icons.email_outlined,
                    text: user.email.isEmpty ? '-' : user.email),
              ],
            ),
          ),
          Icon(Icons.chevron_right_rounded,
              color: const Color(0xFF66708F), size: 25.sp),
        ],
      ),
    );
  }
}

class _SummaryCard extends StatelessWidget {
  final AkunData data;
  const _SummaryCard({required this.data});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.symmetric(vertical: 14.h),
      decoration: _cardDecoration(),
      child: Row(
        children: [
          _SummaryItem(
              icon: Icons.inventory_2_outlined,
              label: 'Pesanan',
              value: '${data.summary.orderCount}'),
          _Divider(),
          _SummaryItem(
              icon: Icons.pets_rounded,
              label: 'Hewan',
              value: '${data.summary.petCount}'),
          _Divider(),
          _SummaryItem(
              icon: Icons.content_cut_rounded,
              label: 'Booking',
              value: '${data.summary.bookingCount}'),
        ],
      ),
    );
  }
}

class _MenuGroup extends StatelessWidget {
  final List<Widget> children;
  const _MenuGroup({required this.children});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: _cardDecoration(),
      child: Column(children: children),
    );
  }
}

class _MenuTile extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback? onTap;
  final bool danger;

  const _MenuTile({
    required this.icon,
    required this.title,
    required this.subtitle,
    this.onTap,
    this.danger = false,
  });

  @override
  Widget build(BuildContext context) {
    final color = danger ? const Color(0xFFFF3B5F) : AppColors.primaryPurple;
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: EdgeInsets.symmetric(horizontal: 14.w, vertical: 13.h),
          child: Row(
            children: [
              Container(
                width: 42.w,
                height: 42.w,
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.1),
                  shape: BoxShape.circle,
                ),
                child: Icon(icon, color: color, size: 22.sp),
              ),
              SizedBox(width: 13.w),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: AppTextStyles.bodyMedium.copyWith(
                        color: danger ? color : const Color(0xFF111827),
                        fontSize: 14.sp,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    SizedBox(height: 3.h),
                    Text(
                      subtitle,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: AppTextStyles.caption.copyWith(
                        color: const Color(0xFF526086),
                        fontSize: 11.5.sp,
                        height: 1.25,
                      ),
                    ),
                  ],
                ),
              ),
              Icon(Icons.chevron_right_rounded,
                  color: const Color(0xFF526086), size: 22.sp),
            ],
          ),
        ),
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
      style: AppTextStyles.h5.copyWith(
        fontSize: 17.sp,
        fontWeight: FontWeight.w900,
        color: const Color(0xFF111827),
      ),
    );
  }
}

class _SummaryItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;

  const _SummaryItem(
      {required this.icon, required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Column(
        children: [
          Icon(icon, color: AppColors.primaryPurple, size: 24.sp),
          SizedBox(height: 7.h),
          Text(value,
              style: AppTextStyles.h5
                  .copyWith(fontWeight: FontWeight.w900, fontSize: 18.sp)),
          SizedBox(height: 2.h),
          Text(label,
              style: AppTextStyles.caption
                  .copyWith(color: const Color(0xFF526086))),
        ],
      ),
    );
  }
}

class _ProfileInfo extends StatelessWidget {
  final IconData icon;
  final String text;
  const _ProfileInfo({required this.icon, required this.text});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, size: 15.sp, color: AppColors.primaryPurple),
        SizedBox(width: 8.w),
        Expanded(
          child: Text(
            text,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: AppTextStyles.bodySmall
                .copyWith(color: const Color(0xFF27345F)),
          ),
        ),
      ],
    );
  }
}

class _IconCircle extends StatelessWidget {
  final IconData icon;
  final String? badge;
  const _IconCircle({required this.icon, this.badge});

  @override
  Widget build(BuildContext context) {
    return Stack(
      clipBehavior: Clip.none,
      children: [
        Container(
          width: 42.w,
          height: 42.w,
          decoration: const BoxDecoration(
              color: AppColors.softPurple, shape: BoxShape.circle),
          child: Icon(icon, color: const Color(0xFF0F1B3D), size: 22.sp),
        ),
        if (badge != null)
          Positioned(
            top: -2.h,
            right: -1.w,
            child: Container(
              width: 19.w,
              height: 19.w,
              alignment: Alignment.center,
              decoration: const BoxDecoration(
                  color: Color(0xFFFF2E63), shape: BoxShape.circle),
              child: Text(badge!,
                  style: TextStyle(
                      color: Colors.white,
                      fontSize: 10.sp,
                      fontWeight: FontWeight.w800)),
            ),
          ),
      ],
    );
  }
}

class _Divider extends StatelessWidget {
  @override
  Widget build(BuildContext context) =>
      Container(width: 1, height: 52.h, color: const Color(0xFFE6E8F1));
}

class _LoadingCard extends StatelessWidget {
  const _LoadingCard();

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 150.h,
      alignment: Alignment.center,
      decoration: _cardDecoration(),
      child: const CircularProgressIndicator(color: AppColors.primaryPurple),
    );
  }
}

class _InlineError extends StatelessWidget {
  final String message;
  const _InlineError({required this.message});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.all(12.w),
      decoration: BoxDecoration(
        color: const Color(0xFFFFEEF2),
        borderRadius: BorderRadius.circular(16.r),
      ),
      child: Text(message,
          style:
              AppTextStyles.bodySmall.copyWith(color: const Color(0xFFFF2E63))),
    );
  }
}

BoxDecoration _cardDecoration({Color? borderColor}) {
  return BoxDecoration(
    color: Colors.white,
    borderRadius: BorderRadius.circular(20.r),
    border: Border.all(color: borderColor ?? const Color(0xFFE1E5F2)),
    boxShadow: [
      BoxShadow(
        color: const Color(0xFF35405F).withValues(alpha: 0.05),
        blurRadius: 18,
        offset: const Offset(0, 8),
      ),
    ],
  );
}

void _showProfileSheet(BuildContext context, AkunData data) {
  final nameController = TextEditingController(text: data.user.displayName);
  final emailController = TextEditingController(text: data.user.email);
  final phoneController = TextEditingController(text: data.user.phone);
  String gender = data.user.gender;

  _showSheet(
    context,
    title: 'Informasi Akun',
    child: StatefulBuilder(
      builder: (context, setState) {
        return Column(
          children: [
            _SheetField(label: 'Nama Lengkap', controller: nameController),
            _SheetField(
                label: 'Email',
                controller: emailController,
                keyboardType: TextInputType.emailAddress),
            _SheetField(
                label: 'No. Handphone',
                controller: phoneController,
                keyboardType: TextInputType.phone),
            Row(
              children: [
                Expanded(
                    child: _GenderButton(
                        label: 'Perempuan',
                        value: 'female',
                        selected: gender == 'female',
                        onTap: () => setState(() => gender = 'female'))),
                SizedBox(width: 10.w),
                Expanded(
                    child: _GenderButton(
                        label: 'Laki-laki',
                        value: 'male',
                        selected: gender == 'male',
                        onTap: () => setState(() => gender = 'male'))),
              ],
            ),
            SizedBox(height: 16.h),
            _PrimaryButton(
              label: 'Simpan Profil',
              onTap: () {
                context.read<AkunBloc>().add(
                      AkunProfileUpdated(
                        fullName: nameController.text.trim(),
                        email: emailController.text.trim(),
                        phone: phoneController.text.trim(),
                        gender: gender,
                      ),
                    );
                Navigator.pop(context);
              },
            ),
          ],
        );
      },
    ),
  );
}

void _showAddressSheet(BuildContext context, AkunData data) {
  final addresses = data.customer?.addressBook ?? const <AkunAddress>[];

  _showSheet(
    context,
    title: 'Alamat Saya',
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (addresses.isEmpty)
          Container(
            width: double.infinity,
            padding: EdgeInsets.all(16.w),
            margin: EdgeInsets.only(bottom: 12.h),
            decoration: BoxDecoration(
              color: const Color(0xFFFBFAFF),
              borderRadius: BorderRadius.circular(18.r),
              border: Border.all(color: const Color(0xFFE3E7F4)),
            ),
            child: Text(
              'Belum ada alamat. Tambahkan alamat pertama kamu dulu ya.',
              style: AppTextStyles.bodySmall.copyWith(
                color: const Color(0xFF526086),
                fontWeight: FontWeight.w700,
              ),
            ),
          )
        else
          ...addresses.map((address) => _AddressRow(address: address)),
        if (data.deliveryQuote != null)
          Container(
            width: double.infinity,
            padding: EdgeInsets.all(12.w),
            margin: EdgeInsets.only(bottom: 12.h),
            decoration: BoxDecoration(
                color: AppColors.softPurple,
                borderRadius: BorderRadius.circular(14.r)),
            child: Text(
              data.deliveryQuote!.isFree
                  ? 'Alamat ini masuk radius gratis ongkir.'
                  : 'Estimasi ongkir: ${_rupiah(data.deliveryQuote!.fee)}',
              style: AppTextStyles.bodySmall.copyWith(
                  fontWeight: FontWeight.w700, color: AppColors.primaryPurple),
            ),
          ),
        _PrimaryButton(
          label: 'Tambah Alamat Baru',
          onTap: () => _showAddressForm(context),
        ),
      ],
    ),
  );
}

void _showAddressForm(BuildContext context, {AkunAddress? address}) {
  final labelController =
      TextEditingController(text: address?.label ?? 'Rumah');
  final addressController = TextEditingController(text: address?.address ?? '');
  final notesController = TextEditingController(text: address?.notes ?? '');
  double? selectedLatitude = address?.latitude;
  double? selectedLongitude = address?.longitude;
  var isPrimary = address?.isPrimary ?? false;

  _showSheet(
    context,
    title: address == null ? 'Tambah Alamat' : 'Edit Alamat',
    child: StatefulBuilder(
      builder: (context, setState) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _SheetField(label: 'Label Alamat', controller: labelController),
          _SheetField(
            label: 'Alamat Lengkap',
            controller: addressController,
            maxLines: 3,
          ),
          _SheetField(
            label: 'Catatan Kurir (Opsional)',
            controller: notesController,
            maxLines: 2,
          ),
          _MapPickerButton(
            latitude: selectedLatitude,
            longitude: selectedLongitude,
            onTap: () async {
              final result = await Navigator.of(context).push<PickedAddress>(
                MaterialPageRoute(
                  builder: (_) => PickAddressMapPage(
                    initialAddress: addressController.text.trim(),
                    initialLatitude: selectedLatitude,
                    initialLongitude: selectedLongitude,
                  ),
                ),
              );
              if (result == null) return;
              setState(() {
                addressController.text = result.address;
                selectedLatitude = result.latitude;
                selectedLongitude = result.longitude;
              });
            },
          ),
          GestureDetector(
            onTap: () => setState(() => isPrimary = !isPrimary),
            child: Container(
              padding: EdgeInsets.all(12.w),
              margin: EdgeInsets.only(bottom: 14.h),
              decoration: BoxDecoration(
                color: isPrimary ? AppColors.softPurple : Colors.white,
                borderRadius: BorderRadius.circular(16.r),
                border: Border.all(
                  color: isPrimary
                      ? AppColors.primaryPurple
                      : const Color(0xFFD8DEED),
                ),
              ),
              child: Row(
                children: [
                  Icon(
                    isPrimary
                        ? Icons.check_circle_rounded
                        : Icons.radio_button_unchecked_rounded,
                    color: isPrimary
                        ? AppColors.primaryPurple
                        : const Color(0xFF9AA3B8),
                  ),
                  SizedBox(width: 10.w),
                  Expanded(
                    child: Text(
                      'Jadikan alamat utama',
                      style: AppTextStyles.bodySmall.copyWith(
                        fontWeight: FontWeight.w800,
                        color: const Color(0xFF172055),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          _PrimaryButton(
            label: address == null ? 'Simpan Alamat' : 'Update Alamat',
            onTap: () {
              final payload = {
                'label': labelController.text.trim(),
                'address': addressController.text.trim(),
                'notes': notesController.text.trim(),
                'isPrimary': isPrimary,
                if (selectedLatitude != null) 'latitude': selectedLatitude,
                if (selectedLongitude != null) 'longitude': selectedLongitude,
              };
              final bloc = context.read<AkunBloc>();
              if (address == null) {
                bloc.add(AkunAddressCreated(payload));
              } else {
                bloc.add(
                  AkunAddressItemUpdated(
                    addressId: address.id,
                    data: payload,
                  ),
                );
              }
              Navigator.pop(context);
            },
          ),
        ],
      ),
    ),
  );
}

void _showPetsSheet(BuildContext context, AkunData data) {
  _showSheet(
    context,
    title: 'Hewan Peliharaan Saya',
    child: Column(
      children: [
        if (data.pets.isEmpty)
          Padding(
            padding: EdgeInsets.symmetric(vertical: 18.h),
            child: Text('Belum ada data hewan.',
                style: AppTextStyles.bodyMedium
                    .copyWith(color: const Color(0xFF526086))),
          )
        else
          ...data.pets.map((pet) => _PetRow(pet: pet)),
        SizedBox(height: 12.h),
        _PrimaryButton(
            label: 'Tambah Hewan', onTap: () => _showPetForm(context)),
      ],
    ),
  );
}

void _showPetForm(BuildContext context, {AkunPet? pet}) {
  final nameController = TextEditingController(text: pet?.namaHewan ?? '');
  final rasController = TextEditingController(text: pet?.ras ?? '');
  final weightController =
      TextEditingController(text: pet?.berat?.toString() ?? '');
  final colorController = TextEditingController(text: pet?.warna ?? '');
  final noteController = TextEditingController(text: pet?.catatanKhusus ?? '');
  String species = pet?.jenis.isNotEmpty == true ? pet!.jenis : 'dog';
  String gender = pet?.gender ?? 'male';

  _showSheet(
    context,
    title: pet == null ? 'Tambah Hewan' : 'Edit Hewan',
    child: StatefulBuilder(
      builder: (context, setState) {
        return Column(
          children: [
            _SheetField(label: 'Nama Hewan', controller: nameController),
            Row(
              children: [
                Expanded(
                    child: _GenderButton(
                        label: 'Anjing',
                        value: 'dog',
                        selected: species == 'dog',
                        onTap: () => setState(() => species = 'dog'))),
                SizedBox(width: 10.w),
                Expanded(
                    child: _GenderButton(
                        label: 'Kucing',
                        value: 'cat',
                        selected: species == 'cat',
                        onTap: () => setState(() => species = 'cat'))),
              ],
            ),
            SizedBox(height: 12.h),
            _SheetField(label: 'Ras', controller: rasController),
            _SheetField(
                label: 'Berat (kg)',
                controller: weightController,
                keyboardType:
                    const TextInputType.numberWithOptions(decimal: true)),
            _SheetField(label: 'Warna', controller: colorController),
            Row(
              children: [
                Expanded(
                    child: _GenderButton(
                        label: 'Jantan',
                        value: 'male',
                        selected: gender == 'male',
                        onTap: () => setState(() => gender = 'male'))),
                SizedBox(width: 10.w),
                Expanded(
                    child: _GenderButton(
                        label: 'Betina',
                        value: 'female',
                        selected: gender == 'female',
                        onTap: () => setState(() => gender = 'female'))),
              ],
            ),
            SizedBox(height: 12.h),
            _SheetField(
                label: 'Catatan Khusus',
                controller: noteController,
                maxLines: 3),
            _PrimaryButton(
              label: pet == null ? 'Simpan Hewan' : 'Update Hewan',
              onTap: () {
                final payload = {
                  'nama_hewan': nameController.text.trim(),
                  'jenis': species,
                  'ras': rasController.text.trim(),
                  'gender': gender,
                  'berat': double.tryParse(weightController.text.trim()),
                  'warna': colorController.text.trim(),
                  'catatan_khusus': noteController.text.trim(),
                };
                final bloc = context.read<AkunBloc>();
                if (pet == null) {
                  bloc.add(AkunPetCreated(payload));
                } else {
                  bloc.add(AkunPetUpdated(petId: pet.id, data: payload));
                }
                Navigator.pop(context);
              },
            ),
          ],
        );
      },
    ),
  );
}

void _confirmLogout(BuildContext context) {
  _showSheet(
    context,
    title: 'Keluar dari Akun?',
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Kamu perlu login lagi untuk menggunakan PawCare.',
            style: AppTextStyles.bodyMedium
                .copyWith(color: const Color(0xFF526086))),
        SizedBox(height: 18.h),
        _PrimaryButton(
            label: 'Ya, Keluar',
            danger: true,
            onTap: () {
              context.read<AkunBloc>().add(const AkunLoggedOut());
              Navigator.pop(context);
            }),
      ],
    ),
  );
}

void _showSheet(BuildContext context,
    {required String title, required Widget child}) {
  showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (_) => BlocProvider.value(
      value: context.read<AkunBloc>(),
      child: Padding(
        padding:
            EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
        child: Container(
          constraints: BoxConstraints(
              maxHeight: MediaQuery.of(context).size.height * 0.86),
          padding: EdgeInsets.fromLTRB(20.w, 18.h, 20.w, 24.h),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(28.r)),
          ),
          child: SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Center(
                    child: Container(
                        width: 44.w,
                        height: 5.h,
                        decoration: BoxDecoration(
                            color: const Color(0xFFE2E6F1),
                            borderRadius: BorderRadius.circular(99)))),
                SizedBox(height: 16.h),
                Text(title,
                    style: AppTextStyles.h5.copyWith(
                        fontWeight: FontWeight.w900, fontSize: 20.sp)),
                SizedBox(height: 16.h),
                child,
              ],
            ),
          ),
        ),
      ),
    ),
  );
}

class _MapPickerButton extends StatelessWidget {
  final double? latitude;
  final double? longitude;
  final VoidCallback onTap;

  const _MapPickerButton({
    required this.latitude,
    required this.longitude,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final hasPoint = latitude != null && longitude != null;
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: double.infinity,
        padding: EdgeInsets.all(14.w),
        margin: EdgeInsets.only(bottom: 14.h),
        decoration: BoxDecoration(
          color: hasPoint ? AppColors.softPurple : const Color(0xFFFBFAFF),
          borderRadius: BorderRadius.circular(18.r),
          border: Border.all(
            color: hasPoint
                ? AppColors.primaryPurple.withValues(alpha: 0.45)
                : const Color(0xFFD8DEED),
          ),
        ),
        child: Row(
          children: [
            Container(
              width: 42.w,
              height: 42.w,
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(14.r),
              ),
              child: Icon(
                hasPoint ? Icons.location_on_rounded : Icons.map_outlined,
                color: AppColors.primaryPurple,
                size: 22.sp,
              ),
            ),
            SizedBox(width: 12.w),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    hasPoint
                        ? 'Titik maps sudah dipilih'
                        : 'Pilih Titik di Maps',
                    style: AppTextStyles.bodySmall.copyWith(
                      fontWeight: FontWeight.w900,
                      color: const Color(0xFF111827),
                    ),
                  ),
                  SizedBox(height: 3.h),
                  Text(
                    hasPoint
                        ? '${latitude!.toStringAsFixed(6)}, ${longitude!.toStringAsFixed(6)}'
                        : 'Cari alamat atau geser pin untuk menentukan lokasi.',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyles.caption.copyWith(
                      color: const Color(0xFF526086),
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ),
            Icon(
              Icons.chevron_right_rounded,
              color: AppColors.primaryPurple,
              size: 24.sp,
            ),
          ],
        ),
      ),
    );
  }
}

class _AddressRow extends StatelessWidget {
  final AkunAddress address;

  const _AddressRow({required this.address});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: EdgeInsets.only(bottom: 10.h),
      padding: EdgeInsets.all(12.w),
      decoration: BoxDecoration(
        color: address.isPrimary ? AppColors.softPurple : Colors.white,
        borderRadius: BorderRadius.circular(18.r),
        border: Border.all(
          color: address.isPrimary
              ? AppColors.primaryPurple.withValues(alpha: 0.35)
              : const Color(0xFFE3E7F4),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 42.w,
                height: 42.w,
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(14.r),
                ),
                child: Icon(
                  Icons.location_on_outlined,
                  color: AppColors.primaryPurple,
                  size: 22.sp,
                ),
              ),
              SizedBox(width: 12.w),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            address.label,
                            style: AppTextStyles.bodyMedium.copyWith(
                              fontWeight: FontWeight.w900,
                              color: const Color(0xFF111827),
                            ),
                          ),
                        ),
                        if (address.isPrimary)
                          Container(
                            padding: EdgeInsets.symmetric(
                              horizontal: 8.w,
                              vertical: 4.h,
                            ),
                            decoration: BoxDecoration(
                              color: const Color(0xFFD7F8E5),
                              borderRadius: BorderRadius.circular(99.r),
                            ),
                            child: Text(
                              'Utama',
                              style: AppTextStyles.caption.copyWith(
                                color: const Color(0xFF159947),
                                fontWeight: FontWeight.w900,
                              ),
                            ),
                          ),
                      ],
                    ),
                    SizedBox(height: 4.h),
                    Text(
                      address.address,
                      style: AppTextStyles.caption.copyWith(
                        color: const Color(0xFF526086),
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    if (address.distanceKm != null) ...[
                      SizedBox(height: 4.h),
                      Text(
                        'Jarak dari toko: ${address.distanceKm} km',
                        style: AppTextStyles.caption.copyWith(
                          color: AppColors.primaryPurple,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ),
          SizedBox(height: 10.h),
          Row(
            children: [
              if (!address.isPrimary)
                Expanded(
                  child: _MiniActionButton(
                    label: 'Jadikan Utama',
                    onTap: () => context
                        .read<AkunBloc>()
                        .add(AkunAddressPrimarySet(address.id)),
                  ),
                ),
              if (!address.isPrimary) SizedBox(width: 8.w),
              Expanded(
                child: _MiniActionButton(
                  label: 'Edit',
                  onTap: () => _showAddressForm(context, address: address),
                ),
              ),
              SizedBox(width: 8.w),
              Expanded(
                child: _MiniActionButton(
                  label: 'Hapus',
                  danger: true,
                  onTap: () => context
                      .read<AkunBloc>()
                      .add(AkunAddressDeleted(address.id)),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _PetRow extends StatelessWidget {
  final AkunPet pet;
  const _PetRow({required this.pet});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: EdgeInsets.only(bottom: 10.h),
      padding: EdgeInsets.all(12.w),
      decoration: BoxDecoration(
          color: const Color(0xFFFBFAFF),
          borderRadius: BorderRadius.circular(16.r),
          border: Border.all(color: const Color(0xFFE3E7F4))),
      child: Row(
        children: [
          Container(
              width: 46.w,
              height: 46.w,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                  color: AppColors.softPurple,
                  borderRadius: BorderRadius.circular(14.r)),
              child: Text(pet.jenis == 'cat' ? '🐱' : '🐶',
                  style: TextStyle(fontSize: 22.sp))),
          SizedBox(width: 12.w),
          Expanded(
              child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                Text(pet.namaHewan,
                    style: AppTextStyles.bodyMedium
                        .copyWith(fontWeight: FontWeight.w900)),
                Text(
                    '${pet.ras.isEmpty ? pet.jenis : pet.ras}${pet.berat == null ? '' : ' • ${pet.berat} Kg'}',
                    style: AppTextStyles.caption
                        .copyWith(color: const Color(0xFF526086))),
              ])),
          IconButton(
              onPressed: () => _showPetForm(context, pet: pet),
              icon: const Icon(Icons.edit_rounded,
                  color: AppColors.primaryPurple)),
          IconButton(
              onPressed: () =>
                  context.read<AkunBloc>().add(AkunPetDeleted(pet.id)),
              icon: const Icon(Icons.delete_outline_rounded,
                  color: Color(0xFFFF3B5F))),
        ],
      ),
    );
  }
}

class _SheetField extends StatelessWidget {
  final String label;
  final TextEditingController controller;
  final TextInputType? keyboardType;
  final int maxLines;

  const _SheetField(
      {required this.label,
      required this.controller,
      this.keyboardType,
      this.maxLines = 1});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(bottom: 12.h),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label,
              style: AppTextStyles.bodySmall.copyWith(
                  fontWeight: FontWeight.w800, color: const Color(0xFF111827))),
          SizedBox(height: 7.h),
          TextField(
            controller: controller,
            keyboardType: keyboardType,
            maxLines: maxLines,
            decoration: InputDecoration(
              filled: true,
              fillColor: const Color(0xFFFBFAFF),
              contentPadding:
                  EdgeInsets.symmetric(horizontal: 14.w, vertical: 13.h),
              border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14.r),
                  borderSide: const BorderSide(color: Color(0xFFD8DEED))),
              enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14.r),
                  borderSide: const BorderSide(color: Color(0xFFD8DEED))),
              focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14.r),
                  borderSide: const BorderSide(
                      color: AppColors.primaryPurple, width: 1.5)),
            ),
          ),
        ],
      ),
    );
  }
}

class _GenderButton extends StatelessWidget {
  final String label;
  final String value;
  final bool selected;
  final VoidCallback onTap;

  const _GenderButton(
      {required this.label,
      required this.value,
      required this.selected,
      required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: EdgeInsets.symmetric(vertical: 12.h),
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: selected ? AppColors.softPurple : Colors.white,
          borderRadius: BorderRadius.circular(14.r),
          border: Border.all(
              color:
                  selected ? AppColors.primaryPurple : const Color(0xFFD8DEED)),
        ),
        child: Text(label,
            style: AppTextStyles.bodySmall.copyWith(
                color: selected
                    ? AppColors.primaryPurple
                    : const Color(0xFF27345F),
                fontWeight: FontWeight.w800)),
      ),
    );
  }
}

class _PrimaryButton extends StatelessWidget {
  final String label;
  final VoidCallback onTap;
  final bool danger;

  const _PrimaryButton(
      {required this.label, required this.onTap, this.danger = false});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 52.h,
      child: ElevatedButton(
        onPressed: onTap,
        style: ElevatedButton.styleFrom(
          backgroundColor:
              danger ? const Color(0xFFFF3B5F) : AppColors.primaryPurple,
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(16.r)),
          elevation: 0,
        ),
        child: Text(label,
            style: AppTextStyles.bodyMedium
                .copyWith(color: Colors.white, fontWeight: FontWeight.w900)),
      ),
    );
  }
}

class _MiniActionButton extends StatelessWidget {
  final String label;
  final VoidCallback onTap;
  final bool danger;

  const _MiniActionButton({
    required this.label,
    required this.onTap,
    this.danger = false,
  });

  @override
  Widget build(BuildContext context) {
    final color = danger ? const Color(0xFFFF3B5F) : AppColors.primaryPurple;
    return SizedBox(
      height: 38.h,
      child: OutlinedButton(
        onPressed: onTap,
        style: OutlinedButton.styleFrom(
          foregroundColor: color,
          side: BorderSide(color: color.withValues(alpha: 0.45)),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(13.r),
          ),
          padding: EdgeInsets.symmetric(horizontal: 8.w),
        ),
        child: Text(
          label,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: AppTextStyles.caption.copyWith(
            color: color,
            fontWeight: FontWeight.w900,
          ),
        ),
      ),
    );
  }
}

String _rupiah(num value) =>
    NumberFormat.currency(locale: 'id_ID', symbol: 'Rp ', decimalDigits: 0)
        .format(value);
