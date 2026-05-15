import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:pawcare/core/theme/app_colors.dart';

class AuthCardContainer extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;
  
  const AuthCardContainer({
    super.key,
    required this.child,
    this.padding,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        // Main white card
        Container(
          width: double.infinity,
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.only(
              topLeft: Radius.circular(32.r),
              topRight: Radius.circular(32.r),
            ),
            boxShadow: [
              BoxShadow(
                color: AppColors.primaryPurple.withValues(alpha: 0.06),
                blurRadius: 20,
                offset: const Offset(0, -2),
              ),
            ],
          ),
          child: Padding(
            padding: padding ??
                EdgeInsets.symmetric(
                  horizontal: 24.w,
                  vertical: 28.h,
                ),
            child: child,
          ),
        ),
        
        // Decorative paw prints on the card (like in design)
        Positioned(
          top: -15.h,
          left: 30.w,
          child: Transform.rotate(
            angle: -0.2,
            child: Icon(
              Icons.pets,
              size: 28.sp,
              color: AppColors.softPurple.withValues(alpha: 0.15),
            ),
          ),
        ),
        
        Positioned(
          top: -10.h,
          right: 50.w,
          child: Transform.rotate(
            angle: 0.3,
            child: Icon(
              Icons.pets,
              size: 24.sp,
              color: AppColors.softPurple.withValues(alpha: 0.12),
            ),
          ),
        ),
      ],
    );
  }
}
