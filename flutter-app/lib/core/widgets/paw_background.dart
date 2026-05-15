import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:pawcare/core/theme/app_colors.dart';

class PawBackground extends StatelessWidget {
  final Widget child;
  
  const PawBackground({
    super.key,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        // Background gradient - lighter purple/lavender
        Container(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [
                const Color(0xFFF5F3FF),
                const Color(0xFFEFEBFF),
                Colors.white.withValues(alpha: 0.95),
              ],
            ),
          ),
        ),
        
        // Decorative circles/blobs - very subtle
        Positioned(
          top: -50.h,
          right: -50.w,
          child: Container(
            width: 200.w,
            height: 200.h,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: RadialGradient(
                colors: [
                  AppColors.softPurple.withValues(alpha: 0.2),
                  AppColors.softPurple.withValues(alpha: 0.0),
                ],
              ),
            ),
          ),
        ),
        
        Positioned(
          top: 100.h,
          left: -60.w,
          child: Container(
            width: 150.w,
            height: 150.h,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: RadialGradient(
                colors: [
                  AppColors.secondaryPurple.withValues(alpha: 0.1),
                  AppColors.secondaryPurple.withValues(alpha: 0.0),
                ],
              ),
            ),
          ),
        ),
        
        // TOP PAW PRINTS - More visible
        Positioned(
          top: 60.h,
          left: 30.w,
          child: Transform.rotate(
            angle: -0.3,
            child: Icon(
              Icons.pets,
              size: 45.sp,
              color: AppColors.softPurple.withValues(alpha: 0.25),
            ),
          ),
        ),
        
        Positioned(
          top: 140.h,
          right: 40.w,
          child: Transform.rotate(
            angle: 0.4,
            child: Icon(
              Icons.pets,
              size: 38.sp,
              color: AppColors.softPurple.withValues(alpha: 0.22),
            ),
          ),
        ),
        
        Positioned(
          top: 220.h,
          left: 50.w,
          child: Transform.rotate(
            angle: 0.2,
            child: Icon(
              Icons.pets,
              size: 32.sp,
              color: AppColors.softPurple.withValues(alpha: 0.18),
            ),
          ),
        ),
        
        // BOTTOM PAW PRINTS - Larger and more visible like in design
        Positioned(
          bottom: 30.h,
          left: 25.w,
          child: Transform.rotate(
            angle: -0.3,
            child: Icon(
              Icons.pets,
              size: 55.sp,
              color: AppColors.softPurple.withValues(alpha: 0.28),
            ),
          ),
        ),
        
        Positioned(
          bottom: 50.h,
          right: 30.w,
          child: Transform.rotate(
            angle: 0.4,
            child: Icon(
              Icons.pets,
              size: 50.sp,
              color: AppColors.softPurple.withValues(alpha: 0.25),
            ),
          ),
        ),
        
        Positioned(
          bottom: 120.h,
          left: 40.w,
          child: Transform.rotate(
            angle: 0.5,
            child: Icon(
              Icons.pets,
              size: 35.sp,
              color: AppColors.softPurple.withValues(alpha: 0.2),
            ),
          ),
        ),
        
        Positioned(
          bottom: 100.h,
          right: 50.w,
          child: Transform.rotate(
            angle: -0.2,
            child: Icon(
              Icons.pets,
              size: 40.sp,
              color: AppColors.softPurple.withValues(alpha: 0.22),
            ),
          ),
        ),
        
        // Child content
        child,
      ],
    );
  }
}
