import 'package:equatable/equatable.dart';

class HomeData extends Equatable {
  final List<HomeBanner> banners;
  final List<HomeCategory> categories;
  final List<HomeProduct> recommendedProducts;
  final List<HomeService> popularServices;

  const HomeData({
    required this.banners,
    required this.categories,
    required this.recommendedProducts,
    required this.popularServices,
  });

  const HomeData.empty()
      : banners = const [],
        categories = const [],
        recommendedProducts = const [],
        popularServices = const [];

  @override
  List<Object?> get props => [
        banners,
        categories,
        recommendedProducts,
        popularServices,
      ];
}

class HomeBanner extends Equatable {
  final String id;
  final String title;
  final String subtitle;
  final String imagePath;
  final String ctaText;
  final String ctaType;
  final String ctaTarget;

  const HomeBanner({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.imagePath,
    required this.ctaText,
    required this.ctaType,
    required this.ctaTarget,
  });

  @override
  List<Object?> get props => [
        id,
        title,
        subtitle,
        imagePath,
        ctaText,
        ctaType,
        ctaTarget,
      ];
}

class HomeCategory extends Equatable {
  final String id;
  final String name;
  final String type;
  final String icon;
  final String color;
  final String targetType;
  final String targetValue;

  const HomeCategory({
    required this.id,
    required this.name,
    required this.type,
    required this.icon,
    required this.color,
    required this.targetType,
    required this.targetValue,
  });

  @override
  List<Object?> get props => [
        id,
        name,
        type,
        icon,
        color,
        targetType,
        targetValue,
      ];
}

class HomeProduct extends Equatable {
  final String id;
  final String code;
  final String name;
  final String category;
  final int price;
  final int stock;
  final String imagePath;
  final int soldQty;

  const HomeProduct({
    required this.id,
    required this.code,
    required this.name,
    required this.category,
    required this.price,
    required this.stock,
    required this.imagePath,
    required this.soldQty,
  });

  @override
  List<Object?> get props => [
        id,
        code,
        name,
        category,
        price,
        stock,
        imagePath,
        soldQty,
      ];
}

class HomeService extends Equatable {
  final String id;
  final String name;
  final String category;
  final String petType;
  final int startingPrice;
  final int durationMinutes;
  final String imagePath;
  final int bookedCount;

  const HomeService({
    required this.id,
    required this.name,
    required this.category,
    required this.petType,
    required this.startingPrice,
    required this.durationMinutes,
    required this.imagePath,
    required this.bookedCount,
  });

  @override
  List<Object?> get props => [
        id,
        name,
        category,
        petType,
        startingPrice,
        durationMinutes,
        imagePath,
        bookedCount,
      ];
}
