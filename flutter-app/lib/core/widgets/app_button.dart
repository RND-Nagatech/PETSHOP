import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import '../theme/app_colors.dart';
import '../theme/app_text_styles.dart';

enum AppButtonType { primary, secondary, outlined, text }

class AppButton extends StatelessWidget {
  final String text;
  final VoidCallback? onPressed;
  final AppButtonType type;
  final bool isLoading;
  final bool isFullWidth;
  final double? height;
  final Widget? icon;
  final EdgeInsetsGeometry? padding;
  final double? borderRadius;
  
  const AppButton({
    super.key,
    required this.text,
    this.onPressed,
    this.type = AppButtonType.primary,
    this.isLoading = false,
    this.isFullWidth = true,
    this.height,
    this.icon,
    this.padding,
    this.borderRadius,
  });

  @override
  Widget build(BuildContext context) {
    final buttonHeight = height ?? 56.h;
    final buttonRadius = borderRadius ?? 16.r;
    
    Widget buttonChild = isLoading
        ? SizedBox(
            width: 24.w,
            height: 24.h,
            child: CircularProgressIndicator(
              strokeWidth: 2.5,
              valueColor: AlwaysStoppedAnimation<Color>(
                type == AppButtonType.outlined || type == AppButtonType.text
                    ? AppColors.primaryPurple
                    : Colors.white,
              ),
            ),
          )
        : Row(
            mainAxisSize: MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (icon != null) ...[
                icon!,
                SizedBox(width: 8.w),
              ],
              Text(
                text,
                style: _getTextStyle(),
              ),
            ],
          );
    
    Widget button;
    
    switch (type) {
      case AppButtonType.primary:
        button = Container(
          height: buttonHeight,
          width: isFullWidth ? double.infinity : null,
          decoration: BoxDecoration(
            gradient: AppColors.primaryGradient,
            borderRadius: BorderRadius.circular(buttonRadius),
            boxShadow: [
              BoxShadow(
                color: AppColors.primaryPurple.withValues(alpha: 0.3),
                blurRadius: 16,
                offset: const Offset(0, 8),
              ),
            ],
          ),
          child: Material(
            color: Colors.transparent,
            child: InkWell(
              onTap: isLoading ? null : onPressed,
              borderRadius: BorderRadius.circular(buttonRadius),
              child: Center(child: buttonChild),
            ),
          ),
        );
        break;
        
      case AppButtonType.secondary:
        button = Container(
          height: buttonHeight,
          width: isFullWidth ? double.infinity : null,
          decoration: BoxDecoration(
            color: AppColors.softPurple,
            borderRadius: BorderRadius.circular(buttonRadius),
          ),
          child: Material(
            color: Colors.transparent,
            child: InkWell(
              onTap: isLoading ? null : onPressed,
              borderRadius: BorderRadius.circular(buttonRadius),
              child: Center(child: buttonChild),
            ),
          ),
        );
        break;
        
      case AppButtonType.outlined:
        button = Container(
          height: buttonHeight,
          width: isFullWidth ? double.infinity : null,
          decoration: BoxDecoration(
            color: Colors.white,
            border: Border.all(
              color: AppColors.border,
              width: 1.5,
            ),
            borderRadius: BorderRadius.circular(buttonRadius),
          ),
          child: Material(
            color: Colors.transparent,
            child: InkWell(
              onTap: isLoading ? null : onPressed,
              borderRadius: BorderRadius.circular(buttonRadius),
              child: Center(child: buttonChild),
            ),
          ),
        );
        break;
        
      case AppButtonType.text:
        button = TextButton(
          onPressed: isLoading ? null : onPressed,
          style: TextButton.styleFrom(
            minimumSize: Size(0, buttonHeight),
            padding: padding ?? EdgeInsets.symmetric(horizontal: 16.w),
          ),
          child: buttonChild,
        );
        break;
    }
    
    return button;
  }
  
  TextStyle _getTextStyle() {
    switch (type) {
      case AppButtonType.primary:
        return AppTextStyles.button.copyWith(color: Colors.white);
      case AppButtonType.secondary:
        return AppTextStyles.button.copyWith(color: AppColors.primaryPurple);
      case AppButtonType.outlined:
        return AppTextStyles.button.copyWith(color: AppColors.textPrimary);
      case AppButtonType.text:
        return AppTextStyles.button.copyWith(color: AppColors.primaryPurple);
    }
  }
}
