import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:flutter_svg/flutter_svg.dart';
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

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _formKey = GlobalKey<FormState>();
  final _identifierController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _obscurePassword = true;

  @override
  void dispose() {
    _identifierController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  void _handleLogin(BuildContext blocContext) {
    if (_formKey.currentState?.validate() ?? false) {
      blocContext.read<AuthBloc>().add(
            AuthEvent.loginRequested(
              identifier: _identifierController.text.trim(),
              password: _passwordController.text,
            ),
          );
    }
  }

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (context) => getIt<AuthBloc>(),
      child: Scaffold(
        resizeToAvoidBottomInset: false,
        backgroundColor: const Color(0xFFF8F6FF),
        body: BlocConsumer<AuthBloc, AuthState>(
          listener: (context, state) {
            state.maybeWhen(
              authenticated: (user) => context.go(RouteNames.home),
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

            return LayoutBuilder(
              builder: (context, constraints) {
                final keyboardInset = MediaQuery.of(context).viewInsets.bottom;
                final keyboardShift = keyboardInset > 0
                    ? -(keyboardInset * 0.68).clamp(130.0, 240.0).toDouble()
                    : 0.0;

                return Stack(
                  children: [
                    const _LoginBackground(),
                    AnimatedSlide(
                      duration: const Duration(milliseconds: 240),
                      curve: Curves.easeOutCubic,
                      offset: Offset(
                        0,
                        constraints.maxHeight <= 0
                            ? 0
                            : keyboardShift / constraints.maxHeight,
                      ),
                      child: SafeArea(
                        child: Column(
                          children: [
                            _HeroSection(isLoading: isLoading),
                            Expanded(
                              child: _LoginCard(
                                formKey: _formKey,
                                identifierController: _identifierController,
                                passwordController: _passwordController,
                                obscurePassword: _obscurePassword,
                                isLoading: isLoading,
                                onTogglePassword: () => setState(
                                    () => _obscurePassword = !_obscurePassword),
                                onLogin: () => _handleLogin(context),
                                onRegister: () =>
                                    context.push(RouteNames.register),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                );
              },
            );
          },
        ),
      ),
    );
  }
}

class _LoginBackground extends StatelessWidget {
  const _LoginBackground();

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [Color(0xFFFAF9FF), Color(0xFFF4F0FF), Colors.white],
              stops: [0, 0.42, 0.78],
            ),
          ),
        ),
        Positioned(
            top: 110.h,
            left: -18.w,
            child: _PawMark(size: 86.w, opacity: 0.45, rotation: -0.28)),
        Positioned(top: 122.h, right: 54.w, child: _SoftDot(size: 42.w)),
        Positioned(
            top: 260.h,
            right: 28.w,
            child: _PawMark(size: 116.w, opacity: 0.34, rotation: 0.2)),
        Positioned(top: 315.h, left: 34.w, child: _SoftDot(size: 50.w)),
      ],
    );
  }
}

class _HeroSection extends StatelessWidget {
  final bool isLoading;

  const _HeroSection({required this.isLoading});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 392.h,
      child: Stack(
        clipBehavior: Clip.none,
        alignment: Alignment.topCenter,
        children: [
          Positioned(
            top: 26.h,
            child: Column(
              children: [
                const _PawLogo(),
                SizedBox(height: 10.h),
                RichText(
                  text: TextSpan(
                    style: AppTextStyles.h1.copyWith(
                      fontSize: 42.sp,
                      fontWeight: FontWeight.w800,
                      letterSpacing: -1.8,
                      height: 0.95,
                    ),
                    children: const [
                      TextSpan(
                          text: 'Paw',
                          style: TextStyle(color: Color(0xFF121A33))),
                      TextSpan(
                          text: 'Care',
                          style: TextStyle(color: AppColors.primaryPurple)),
                    ],
                  ),
                ),
                SizedBox(height: 8.h),
                Text(
                  'Petshop & Grooming',
                  style: AppTextStyles.bodyLarge.copyWith(
                    color: AppColors.primaryPurple,
                    fontSize: 18.sp,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
          Positioned(
            bottom: -96.h,
            left: 10.w,
            right: 10.w,
            child: Image.asset(
              AssetConstants.loginPetHero,
              height: 278.h,
              fit: BoxFit.contain,
              errorBuilder: (_, __, ___) => Icon(Icons.pets,
                  size: 140.sp,
                  color: AppColors.primaryPurple.withValues(alpha: 0.25)),
            ),
          ),
        ],
      ),
    );
  }
}

class _LoginCard extends StatelessWidget {
  final GlobalKey<FormState> formKey;
  final TextEditingController identifierController;
  final TextEditingController passwordController;
  final bool obscurePassword;
  final bool isLoading;
  final VoidCallback onTogglePassword;
  final VoidCallback onLogin;
  final VoidCallback onRegister;

  const _LoginCard({
    required this.formKey,
    required this.identifierController,
    required this.passwordController,
    required this.obscurePassword,
    required this.isLoading,
    required this.onTogglePassword,
    required this.onLogin,
    required this.onRegister,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      clipBehavior: Clip.hardEdge,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(44.r)),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF5B2EFF).withValues(alpha: 0.08),
            blurRadius: 38,
            offset: const Offset(0, -10),
          ),
        ],
      ),
      child: Stack(
        children: [
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            height: 92.h,
            child: const _LoginCardWave(),
          ),
          Padding(
            padding: EdgeInsets.fromLTRB(34.w, 20.h, 34.w, 12.h),
            child: Form(
              key: formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Center(
                    child: Column(
                      children: [
                        Text(
                          'Selamat datang!',
                          style: AppTextStyles.h3.copyWith(
                              fontSize: 22.sp, fontWeight: FontWeight.w800),
                        ),
                        SizedBox(height: 8.h),
                        Text(
                          'Masuk untuk melanjutkan ke akun Anda',
                          textAlign: TextAlign.center,
                          style: AppTextStyles.bodyMedium.copyWith(
                              color: const Color(0xFF172055),
                              fontSize: 13.5.sp),
                        ),
                      ],
                    ),
                  ),
                  SizedBox(height: 20.h),
                  const _FieldLabel('Email atau No. Telepon'),
                  SizedBox(height: 8.h),
                  _AuthInput(
                    controller: identifierController,
                    hintText: 'Masukkan email atau no. telepon',
                    keyboardType: TextInputType.emailAddress,
                    textInputAction: TextInputAction.next,
                    enabled: !isLoading,
                    prefixIcon: Icons.person_outline_rounded,
                    validator: (value) => value == null || value.isEmpty
                        ? 'Email atau No. Telepon harus diisi'
                        : null,
                  ),
                  SizedBox(height: 12.h),
                  const _FieldLabel('Kata Sandi'),
                  SizedBox(height: 8.h),
                  _AuthInput(
                    controller: passwordController,
                    hintText: 'Masukkan kata sandi',
                    obscureText: obscurePassword,
                    textInputAction: TextInputAction.done,
                    enabled: !isLoading,
                    prefixIcon: Icons.lock_outline_rounded,
                    suffixIcon: IconButton(
                      onPressed: isLoading ? null : onTogglePassword,
                      icon: Icon(
                          obscurePassword
                              ? Icons.visibility_outlined
                              : Icons.visibility_off_outlined,
                          color: const Color(0xFF66709A),
                          size: 22.sp),
                    ),
                    onSubmitted: (_) => onLogin(),
                    validator: (value) {
                      if (value == null || value.isEmpty) {
                        return 'Password harus diisi';
                      }
                      if (value.length < AppConstants.minPasswordLength) {
                        return 'Password minimal ${AppConstants.minPasswordLength} karakter';
                      }
                      return null;
                    },
                  ),
                  SizedBox(height: 6.h),
                  Align(
                    alignment: Alignment.centerRight,
                    child: TextButton(
                      onPressed: isLoading ? null : () {},
                      style: TextButton.styleFrom(
                          padding: EdgeInsets.zero,
                          minimumSize: Size.zero,
                          tapTargetSize: MaterialTapTargetSize.shrinkWrap),
                      child: Text('Lupa kata sandi?',
                          style:
                              AppTextStyles.link.copyWith(fontSize: 13.5.sp)),
                    ),
                  ),
                  SizedBox(height: 14.h),
                  _GradientLoginButton(
                      isLoading: isLoading, onPressed: onLogin),
                  SizedBox(height: 14.h),
                  Center(
                    child: Wrap(
                      alignment: WrapAlignment.center,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        Text('Belum punya akun? ',
                            style: AppTextStyles.bodyMedium.copyWith(
                                color: const Color(0xFF172055),
                                fontSize: 13.5.sp)),
                        GestureDetector(
                          onTap: onRegister,
                          child: Text('Buat akun',
                              style: AppTextStyles.link
                                  .copyWith(fontSize: 13.5.sp)),
                        ),
                      ],
                    ),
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

class _LoginCardWave extends StatelessWidget {
  const _LoginCardWave();

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Positioned.fill(
          child: CustomPaint(
            painter: _WavePainter(),
          ),
        ),
        Positioned(
          left: 22.w,
          bottom: 22.h,
          child: _PawMark(size: 44.w, opacity: 0.55, rotation: -0.25),
        ),
        Positioned(
          right: 28.w,
          bottom: -2.h,
          child: _PawMark(size: 52.w, opacity: 0.46, rotation: 0.14),
        ),
      ],
    );
  }
}

class _WavePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final wavePaint = Paint()..color = const Color(0xFFEFE8FF);
    final secondWavePaint = Paint()
      ..color = const Color(0xFFE5D9FF).withValues(alpha: 0.72);

    final firstWave = Path()
      ..moveTo(0, size.height * 0.58)
      ..cubicTo(
        size.width * 0.22,
        size.height * 0.28,
        size.width * 0.38,
        size.height * 0.42,
        size.width * 0.56,
        size.height * 0.68,
      )
      ..cubicTo(
        size.width * 0.72,
        size.height * 0.91,
        size.width * 0.84,
        size.height * 0.22,
        size.width,
        size.height * 0.48,
      )
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();

    final secondWave = Path()
      ..moveTo(0, size.height * 0.86)
      ..cubicTo(
        size.width * 0.24,
        size.height * 0.54,
        size.width * 0.42,
        size.height * 0.78,
        size.width * 0.62,
        size.height * 0.86,
      )
      ..cubicTo(
        size.width * 0.8,
        size.height * 0.96,
        size.width * 0.91,
        size.height * 0.72,
        size.width,
        size.height * 0.65,
      )
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();

    canvas.drawPath(firstWave, wavePaint);
    canvas.drawPath(secondWave, secondWavePaint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _FieldLabel extends StatelessWidget {
  final String text;

  const _FieldLabel(this.text);

  @override
  Widget build(BuildContext context) {
    return Text(
      text,
      style: AppTextStyles.bodyMedium.copyWith(
        color: const Color(0xFF172055),
        fontSize: 14.sp,
        fontWeight: FontWeight.w500,
      ),
    );
  }
}

class _AuthInput extends StatelessWidget {
  final TextEditingController controller;
  final String hintText;
  final IconData prefixIcon;
  final Widget? suffixIcon;
  final bool obscureText;
  final bool enabled;
  final TextInputType? keyboardType;
  final TextInputAction? textInputAction;
  final String? Function(String?)? validator;
  final void Function(String)? onSubmitted;

  const _AuthInput({
    required this.controller,
    required this.hintText,
    required this.prefixIcon,
    this.suffixIcon,
    this.obscureText = false,
    this.enabled = true,
    this.keyboardType,
    this.textInputAction,
    this.validator,
    this.onSubmitted,
  });

  @override
  Widget build(BuildContext context) {
    return TextFormField(
      controller: controller,
      obscureText: obscureText,
      enabled: enabled,
      keyboardType: keyboardType,
      textInputAction: textInputAction,
      validator: validator,
      onFieldSubmitted: onSubmitted,
      style: AppTextStyles.inputText
          .copyWith(fontSize: 14.sp, color: const Color(0xFF172055)),
      decoration: InputDecoration(
        hintText: hintText,
        hintStyle: AppTextStyles.inputHint
            .copyWith(fontSize: 14.sp, color: const Color(0xFF9AA1BD)),
        filled: true,
        fillColor: Colors.white,
        prefixIcon:
            Icon(prefixIcon, color: const Color(0xFF66709A), size: 22.sp),
        suffixIcon: suffixIcon,
        contentPadding: EdgeInsets.symmetric(horizontal: 18.w, vertical: 13.h),
        border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12.r),
            borderSide: const BorderSide(color: Color(0xFFD1D6EA))),
        enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12.r),
            borderSide: const BorderSide(color: Color(0xFFD1D6EA), width: 1.1)),
        focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12.r),
            borderSide:
                const BorderSide(color: AppColors.primaryPurple, width: 1.4)),
        errorBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12.r),
            borderSide: const BorderSide(color: AppColors.error, width: 1.1)),
        focusedErrorBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12.r),
            borderSide: const BorderSide(color: AppColors.error, width: 1.4)),
      ),
    );
  }
}

class _GradientLoginButton extends StatelessWidget {
  final bool isLoading;
  final VoidCallback onPressed;

  const _GradientLoginButton(
      {required this.isLoading, required this.onPressed});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 50.h,
      child: DecoratedBox(
        decoration: BoxDecoration(
          gradient: const LinearGradient(
              colors: [Color(0xFF681FFF), Color(0xFF4A16E8)]),
          borderRadius: BorderRadius.circular(12.r),
          boxShadow: [
            BoxShadow(
                color: AppColors.primaryPurple.withValues(alpha: 0.22),
                blurRadius: 24,
                offset: const Offset(0, 12))
          ],
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: isLoading ? null : onPressed,
            borderRadius: BorderRadius.circular(12.r),
            child: Center(
              child: isLoading
                  ? SizedBox(
                      width: 22.w,
                      height: 22.w,
                      child: const CircularProgressIndicator(
                          strokeWidth: 2.4, color: Colors.white))
                  : Text('Masuk',
                      style: AppTextStyles.button.copyWith(
                          fontSize: 16.sp, fontWeight: FontWeight.w600)),
            ),
          ),
        ),
      ),
    );
  }
}

class _PawLogo extends StatelessWidget {
  const _PawLogo();

  @override
  Widget build(BuildContext context) {
    return SvgPicture.asset(
      AssetConstants.pawLogo,
      width: 74.w,
      height: 70.w,
      fit: BoxFit.contain,
    );
  }
}

class _PawMark extends StatelessWidget {
  final double size;
  final double opacity;
  final double rotation;

  const _PawMark(
      {required this.size, required this.opacity, required this.rotation});

  @override
  Widget build(BuildContext context) {
    return Transform.rotate(
      angle: rotation,
      child: Icon(Icons.pets_rounded,
          size: size, color: AppColors.softPurple.withValues(alpha: opacity)),
    );
  }
}

class _SoftDot extends StatelessWidget {
  final double size;

  const _SoftDot({required this.size});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: AppColors.softPurple.withValues(alpha: 0.42)),
    );
  }
}
