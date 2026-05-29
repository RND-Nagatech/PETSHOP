import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:pawcare/core/constants/app_constants.dart';
import 'package:pawcare/core/constants/asset_constants.dart';
import 'package:pawcare/core/injector.dart';
import 'package:pawcare/core/router/route_names.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';
import 'package:pawcare/features/auth/presentation/bloc/auth_bloc.dart';
import 'package:pawcare/features/auth/presentation/bloc/auth_event.dart';
import 'package:pawcare/features/auth/presentation/bloc/auth_state.dart';

class RegisterPage extends StatefulWidget {
  const RegisterPage({super.key});

  @override
  State<RegisterPage> createState() => _RegisterPageState();
}

class _RegisterPageState extends State<RegisterPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();

  bool _obscurePassword = true;
  bool _obscureConfirmPassword = true;
  bool _isAgreed = false;
  String? _selectedGender;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  void _handleRegister(BuildContext blocContext) {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    if (!_isAgreed) {
      ScaffoldMessenger.of(blocContext).showSnackBar(
        const SnackBar(
          content: Text('Anda harus menyetujui syarat dan ketentuan'),
          backgroundColor: AppColors.error,
        ),
      );
      return;
    }

    final phone = _phoneController.text.trim();
    blocContext.read<AuthBloc>().add(
          AuthEvent.registerRequested(
            name: _nameController.text.trim(),
            email: _emailController.text.trim(),
            phone: phone.isEmpty ? null : '+62$phone',
            password: _passwordController.text,
            gender: _selectedGender,
          ),
        );
  }

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (context) => getIt<AuthBloc>(),
      child: Scaffold(
        backgroundColor: const Color(0xFFFAF9FF),
        body: BlocConsumer<AuthBloc, AuthState>(
          listener: (context, state) {
            state.maybeWhen(
              authenticated: (_) => context.go(RouteNames.home),
              error: (message) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(message),
                    backgroundColor: AppColors.error,
                  ),
                );
              },
              orElse: () {},
            );
          },
          builder: (context, state) {
            final isLoading = state is AuthLoading;

            return Stack(
              children: [
                const _RegisterBackground(),
                SafeArea(
                  child: Padding(
                    padding: EdgeInsets.fromLTRB(24.w, 18.h, 24.w, 0),
                    child: Column(
                      children: [
                        _RegisterHeader(onBack: () => context.pop()),
                        SizedBox(height: 18.h),
                        const _RegisterHero(),
                        SizedBox(height: 18.h),
                        Expanded(
                          child: _RegisterCard(
                            formKey: _formKey,
                            nameController: _nameController,
                            emailController: _emailController,
                            phoneController: _phoneController,
                            passwordController: _passwordController,
                            confirmPasswordController:
                                _confirmPasswordController,
                            obscurePassword: _obscurePassword,
                            obscureConfirmPassword: _obscureConfirmPassword,
                            selectedGender: _selectedGender,
                            isAgreed: _isAgreed,
                            isLoading: isLoading,
                            onTogglePassword: () => setState(
                                () => _obscurePassword = !_obscurePassword),
                            onToggleConfirmPassword: () => setState(() =>
                                _obscureConfirmPassword =
                                    !_obscureConfirmPassword),
                            onGenderChanged: (value) =>
                                setState(() => _selectedGender = value),
                            onAgreementChanged: (value) =>
                                setState(() => _isAgreed = value ?? false),
                            onRegister: () => _handleRegister(context),
                            onLogin: () => context.go(RouteNames.login),
                          ),
                        ),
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

class _RegisterHeader extends StatelessWidget {
  final VoidCallback onBack;

  const _RegisterHeader({required this.onBack});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        IconButton(
          onPressed: onBack,
          icon: Icon(Icons.arrow_back_rounded,
              color: AppColors.primaryPurple, size: 28.sp),
          padding: EdgeInsets.zero,
          constraints: BoxConstraints.tight(Size(42.w, 42.w)),
        ),
        Expanded(
          child: Column(
            children: [
              Text(
                'Buat Akun',
                style: AppTextStyles.h3.copyWith(
                  fontSize: 22.sp,
                  fontWeight: FontWeight.w800,
                  color: const Color(0xFF121A33),
                ),
              ),
              SizedBox(height: 4.h),
              Text(
                'Buat akun baru untuk menikmati layanan PawCare',
                textAlign: TextAlign.center,
                style: AppTextStyles.bodySmall.copyWith(
                  fontSize: 12.5.sp,
                  color: const Color(0xFF66709A),
                ),
              ),
            ],
          ),
        ),
        SizedBox(width: 42.w),
      ],
    );
  }
}

class _RegisterHero extends StatelessWidget {
  const _RegisterHero();

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 72.h,
      child: Center(
        child: SvgPicture.asset(
          AssetConstants.pawLogo,
          width: 70.w,
          height: 66.w,
        ),
      ),
    );
  }
}

class _RegisterCard extends StatelessWidget {
  final GlobalKey<FormState> formKey;
  final TextEditingController nameController;
  final TextEditingController emailController;
  final TextEditingController phoneController;
  final TextEditingController passwordController;
  final TextEditingController confirmPasswordController;
  final bool obscurePassword;
  final bool obscureConfirmPassword;
  final String? selectedGender;
  final bool isAgreed;
  final bool isLoading;
  final VoidCallback onTogglePassword;
  final VoidCallback onToggleConfirmPassword;
  final ValueChanged<String?> onGenderChanged;
  final ValueChanged<bool?> onAgreementChanged;
  final VoidCallback onRegister;
  final VoidCallback onLogin;

  const _RegisterCard({
    required this.formKey,
    required this.nameController,
    required this.emailController,
    required this.phoneController,
    required this.passwordController,
    required this.confirmPasswordController,
    required this.obscurePassword,
    required this.obscureConfirmPassword,
    required this.selectedGender,
    required this.isAgreed,
    required this.isLoading,
    required this.onTogglePassword,
    required this.onToggleConfirmPassword,
    required this.onGenderChanged,
    required this.onAgreementChanged,
    required this.onRegister,
    required this.onLogin,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      clipBehavior: Clip.hardEdge,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(28.r)),
        boxShadow: [
          BoxShadow(
            color: AppColors.primaryPurple.withValues(alpha: 0.08),
            blurRadius: 34,
            offset: const Offset(0, 14),
          ),
        ],
      ),
      child: Form(
        key: formKey,
        child: SingleChildScrollView(
          keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
          padding: EdgeInsets.fromLTRB(
            22.w,
            24.h,
            22.w,
            26.h + MediaQuery.of(context).viewInsets.bottom,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _RegisterInput(
                label: 'Nama Lengkap',
                hintText: 'Masukkan nama lengkap Anda',
                icon: Icons.person_outline_rounded,
                controller: nameController,
                enabled: !isLoading,
                textInputAction: TextInputAction.next,
                validator: (value) => value == null || value.trim().length < 3
                    ? 'Nama lengkap minimal 3 karakter'
                    : null,
              ),
              SizedBox(height: 18.h),
              _RegisterInput(
                label: 'Email',
                hintText: 'Masukkan email Anda',
                icon: Icons.mail_outline_rounded,
                controller: emailController,
                enabled: !isLoading,
                keyboardType: TextInputType.emailAddress,
                textInputAction: TextInputAction.next,
                validator: (value) {
                  final email = value?.trim() ?? '';
                  if (email.isEmpty) return 'Email harus diisi';
                  if (!email.contains('@')) return 'Format email tidak valid';
                  return null;
                },
              ),
              SizedBox(height: 18.h),
              _PhoneInput(
                controller: phoneController,
                enabled: !isLoading,
              ),
              SizedBox(height: 18.h),
              _RegisterInput(
                label: 'Kata Sandi',
                hintText: 'Buat kata sandi',
                icon: Icons.lock_outline_rounded,
                controller: passwordController,
                enabled: !isLoading,
                obscureText: obscurePassword,
                textInputAction: TextInputAction.next,
                suffixIcon: IconButton(
                  onPressed: isLoading ? null : onTogglePassword,
                  icon: Icon(
                    obscurePassword
                        ? Icons.visibility_outlined
                        : Icons.visibility_off_outlined,
                    color: AppColors.primaryPurple,
                    size: 21.sp,
                  ),
                ),
                helperText:
                    'Minimal 8 karakter dengan kombinasi huruf dan angka',
                validator: (value) {
                  final password = value ?? '';
                  if (password.length < AppConstants.minPasswordLength) {
                    return 'Kata sandi minimal ${AppConstants.minPasswordLength} karakter';
                  }
                  return null;
                },
              ),
              SizedBox(height: 18.h),
              _RegisterInput(
                label: 'Konfirmasi Kata Sandi',
                hintText: 'Masukkan ulang kata sandi',
                icon: Icons.lock_outline_rounded,
                controller: confirmPasswordController,
                enabled: !isLoading,
                obscureText: obscureConfirmPassword,
                textInputAction: TextInputAction.done,
                suffixIcon: IconButton(
                  onPressed: isLoading ? null : onToggleConfirmPassword,
                  icon: Icon(
                    obscureConfirmPassword
                        ? Icons.visibility_outlined
                        : Icons.visibility_off_outlined,
                    color: AppColors.primaryPurple,
                    size: 21.sp,
                  ),
                ),
                validator: (value) => value != passwordController.text
                    ? 'Konfirmasi kata sandi tidak sama'
                    : null,
              ),
              SizedBox(height: 20.h),
              Text.rich(
                TextSpan(
                  text: 'Jenis Kelamin ',
                  style: AppTextStyles.label.copyWith(
                    color: const Color(0xFF172055),
                    fontSize: 14.sp,
                  ),
                  children: [
                    TextSpan(
                      text: '(Opsional)',
                      style: AppTextStyles.label.copyWith(
                        color: const Color(0xFF9AA1BD),
                        fontSize: 14.sp,
                      ),
                    ),
                  ],
                ),
              ),
              SizedBox(height: 10.h),
              Row(
                children: [
                  Expanded(
                    child: _GenderOption(
                      label: 'Perempuan',
                      value: 'female',
                      icon: Icons.female_rounded,
                      iconColor: const Color(0xFFE13DCC),
                      selectedValue: selectedGender,
                      onTap: isLoading ? null : onGenderChanged,
                    ),
                  ),
                  SizedBox(width: 12.w),
                  Expanded(
                    child: _GenderOption(
                      label: 'Laki-laki',
                      value: 'male',
                      icon: Icons.male_rounded,
                      iconColor: const Color(0xFF2D8CFF),
                      selectedValue: selectedGender,
                      onTap: isLoading ? null : onGenderChanged,
                    ),
                  ),
                ],
              ),
              SizedBox(height: 20.h),
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  SizedBox(
                    width: 26.w,
                    height: 26.w,
                    child: Checkbox(
                      value: isAgreed,
                      onChanged: isLoading ? null : onAgreementChanged,
                      activeColor: AppColors.primaryPurple,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(5.r),
                      ),
                      side: const BorderSide(
                          color: Color(0xFFC9CEE2), width: 1.5),
                    ),
                  ),
                  SizedBox(width: 12.w),
                  Expanded(
                    child: Text.rich(
                      TextSpan(
                        text: 'Saya telah membaca dan menyetujui ',
                        style: AppTextStyles.bodySmall.copyWith(
                          color: const Color(0xFF66709A),
                          fontSize: 12.5.sp,
                        ),
                        children: [
                          TextSpan(
                            text: 'Syarat & Ketentuan',
                            style:
                                AppTextStyles.link.copyWith(fontSize: 12.5.sp),
                          ),
                          const TextSpan(text: ' dan '),
                          TextSpan(
                            text: 'Kebijakan Privasi',
                            style:
                                AppTextStyles.link.copyWith(fontSize: 12.5.sp),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
              SizedBox(height: 22.h),
              _RegisterButton(isLoading: isLoading, onPressed: onRegister),
              SizedBox(height: 24.h),
              Center(
                child: Wrap(
                  alignment: WrapAlignment.center,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Text(
                      'Sudah punya akun? ',
                      style: AppTextStyles.bodyMedium.copyWith(
                        color: const Color(0xFF66709A),
                        fontSize: 13.5.sp,
                      ),
                    ),
                    GestureDetector(
                      onTap: isLoading ? null : onLogin,
                      child: Text(
                        'Login di sini',
                        style: AppTextStyles.link.copyWith(fontSize: 13.5.sp),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _RegisterInput extends StatelessWidget {
  final String label;
  final String hintText;
  final IconData icon;
  final TextEditingController controller;
  final bool enabled;
  final bool obscureText;
  final TextInputType? keyboardType;
  final TextInputAction? textInputAction;
  final Widget? suffixIcon;
  final String? helperText;
  final String? Function(String?)? validator;

  const _RegisterInput({
    required this.label,
    required this.hintText,
    required this.icon,
    required this.controller,
    required this.enabled,
    this.obscureText = false,
    this.keyboardType,
    this.textInputAction,
    this.suffixIcon,
    this.helperText,
    this.validator,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Icon(icon, color: AppColors.primaryPurple, size: 22.sp),
            SizedBox(width: 12.w),
            Text(
              label,
              style: AppTextStyles.label.copyWith(
                color: const Color(0xFF172055),
                fontSize: 14.sp,
              ),
            ),
          ],
        ),
        SizedBox(height: 10.h),
        TextFormField(
          controller: controller,
          enabled: enabled,
          obscureText: obscureText,
          keyboardType: keyboardType,
          textInputAction: textInputAction,
          validator: validator,
          style: AppTextStyles.inputText.copyWith(fontSize: 14.sp),
          decoration: _inputDecoration(hintText, suffixIcon),
        ),
        if (helperText != null) ...[
          SizedBox(height: 8.h),
          Padding(
            padding: EdgeInsets.only(left: 4.w),
            child: Text(
              helperText!,
              style: AppTextStyles.bodySmall.copyWith(
                color: const Color(0xFF66709A),
                fontSize: 11.5.sp,
              ),
            ),
          ),
        ],
      ],
    );
  }
}

class _PhoneInput extends StatelessWidget {
  final TextEditingController controller;
  final bool enabled;

  const _PhoneInput({required this.controller, required this.enabled});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Icon(Icons.phone_outlined,
                color: AppColors.primaryPurple, size: 22.sp),
            SizedBox(width: 12.w),
            Text(
              'No. Handphone',
              style: AppTextStyles.label.copyWith(
                color: const Color(0xFF172055),
                fontSize: 14.sp,
              ),
            ),
          ],
        ),
        SizedBox(height: 10.h),
        TextFormField(
          controller: controller,
          enabled: enabled,
          keyboardType: TextInputType.phone,
          textInputAction: TextInputAction.next,
          inputFormatters: [
            FilteringTextInputFormatter.digitsOnly,
            TextInputFormatter.withFunction((oldValue, newValue) {
              // prevent leading zero: if user types '0' as first char, strip it
              if (oldValue.text.isEmpty && newValue.text.startsWith('0')) {
                final cleaned = newValue.text.replaceFirst(RegExp(r'^0+'), '');
                return TextEditingValue(
                  text: cleaned,
                  selection: TextSelection.collapsed(offset: cleaned.length),
                );
              }
              return newValue;
            }),
          ],
          validator: (value) {
            final phone = value?.trim() ?? '';
            if (phone.isEmpty) return 'Nomor handphone harus diisi';
            if (phone.startsWith('0'))
              return 'Jangan diawali 0 karena +62 sudah ada';
            if (phone.length < 8) return 'Nomor handphone tidak valid';
            return null;
          },
          style: AppTextStyles.inputText.copyWith(fontSize: 14.sp),
          decoration:
              _inputDecoration('Masukkan nomor handphone', null).copyWith(
            prefixIcon: Container(
              width: 76.w,
              margin: EdgeInsets.only(right: 10.w),
              decoration: const BoxDecoration(
                border: Border(right: BorderSide(color: Color(0xFFE1E5F2))),
              ),
              alignment: Alignment.center,
              child: Text(
                '+62',
                style: AppTextStyles.bodyMedium.copyWith(
                  color: const Color(0xFF172055),
                  fontSize: 14.sp,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

InputDecoration _inputDecoration(String hintText, Widget? suffixIcon) {
  return InputDecoration(
    hintText: hintText,
    hintStyle: AppTextStyles.inputHint.copyWith(
      fontSize: 13.5.sp,
      color: const Color(0xFF9AA1BD),
    ),
    suffixIcon: suffixIcon,
    filled: true,
    fillColor: Colors.white,
    contentPadding: EdgeInsets.symmetric(horizontal: 18.w, vertical: 15.h),
    border: OutlineInputBorder(
      borderRadius: BorderRadius.circular(10.r),
      borderSide: const BorderSide(color: Color(0xFFD8DDEF)),
    ),
    enabledBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(10.r),
      borderSide: const BorderSide(color: Color(0xFFD8DDEF), width: 1.1),
    ),
    focusedBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(10.r),
      borderSide: const BorderSide(color: AppColors.primaryPurple, width: 1.4),
    ),
    errorBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(10.r),
      borderSide: const BorderSide(color: AppColors.error, width: 1.1),
    ),
    focusedErrorBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(10.r),
      borderSide: const BorderSide(color: AppColors.error, width: 1.4),
    ),
  );
}

class _GenderOption extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;
  final Color iconColor;
  final String? selectedValue;
  final ValueChanged<String?>? onTap;

  const _GenderOption({
    required this.label,
    required this.value,
    required this.icon,
    required this.iconColor,
    required this.selectedValue,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final isSelected = selectedValue == value;
    return InkWell(
      onTap: onTap == null ? null : () => onTap!(isSelected ? null : value),
      borderRadius: BorderRadius.circular(10.r),
      child: AnimatedContainer(
        duration: AppConstants.shortAnimationDuration,
        height: 58.h,
        decoration: BoxDecoration(
          color: isSelected ? AppColors.softPurple : Colors.white,
          borderRadius: BorderRadius.circular(10.r),
          border: Border.all(
            color:
                isSelected ? AppColors.primaryPurple : const Color(0xFFD8DDEF),
            width: isSelected ? 1.4 : 1.1,
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, color: iconColor, size: 24.sp),
            SizedBox(width: 10.w),
            Text(
              label,
              style: AppTextStyles.bodyMedium.copyWith(
                color: const Color(0xFF172055),
                fontSize: 13.5.sp,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _RegisterButton extends StatelessWidget {
  final bool isLoading;
  final VoidCallback onPressed;

  const _RegisterButton({required this.isLoading, required this.onPressed});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 56.h,
      child: DecoratedBox(
        decoration: BoxDecoration(
          gradient: const LinearGradient(
            colors: [Color(0xFF681FFF), Color(0xFF4A16E8)],
          ),
          borderRadius: BorderRadius.circular(10.r),
          boxShadow: [
            BoxShadow(
              color: AppColors.primaryPurple.withValues(alpha: 0.22),
              blurRadius: 24,
              offset: const Offset(0, 12),
            ),
          ],
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: isLoading ? null : onPressed,
            borderRadius: BorderRadius.circular(10.r),
            child: Center(
              child: isLoading
                  ? SizedBox(
                      width: 22.w,
                      height: 22.w,
                      child: const CircularProgressIndicator(
                        strokeWidth: 2.4,
                        color: Colors.white,
                      ),
                    )
                  : Text(
                      'Buat Akun',
                      style: AppTextStyles.button.copyWith(fontSize: 16.sp),
                    ),
            ),
          ),
        ),
      ),
    );
  }
}

class _RegisterBackground extends StatelessWidget {
  const _RegisterBackground();

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [Color(0xFFFAF9FF), Color(0xFFF2EDFF), Colors.white],
              stops: [0, 0.36, 0.76],
            ),
          ),
        ),
        Positioned(
          top: 140.h,
          left: -8.w,
          child: Icon(Icons.pets_rounded,
              size: 78.w, color: AppColors.softPurple.withValues(alpha: 0.82)),
        ),
        Positioned(
          top: 158.h,
          right: 18.w,
          child: Icon(Icons.pets_rounded,
              size: 58.w, color: AppColors.softPurple.withValues(alpha: 0.72)),
        ),
        Positioned(
          top: 250.h,
          left: 84.w,
          right: 44.w,
          child: Container(
            height: 128.h,
            decoration: BoxDecoration(
              color: AppColors.softPurple.withValues(alpha: 0.42),
              borderRadius: BorderRadius.circular(60.r),
            ),
          ),
        ),
      ],
    );
  }
}
