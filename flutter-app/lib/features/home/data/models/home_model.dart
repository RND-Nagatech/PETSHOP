import 'package:pawcare/features/home/domain/entities/home.dart';

class HomeModel extends HomeData {
  const HomeModel({
    required super.banners,
    required super.categories,
    required super.recommendedProducts,
    required super.popularServices,
  });

  factory HomeModel.fromJson(Map<String, dynamic> json) {
    return HomeModel(
      banners: _list(json['banners']).map(HomeBannerModel.fromJson).toList(),
      categories:
          _list(json['categories']).map(HomeCategoryModel.fromJson).toList(),
      recommendedProducts: _list(json['recommendedProducts'])
          .map(HomeProductModel.fromJson)
          .toList(),
      popularServices: _list(json['popularServices'])
          .map(HomeServiceModel.fromJson)
          .toList(),
    );
  }

  static List<Map<String, dynamic>> _list(dynamic value) {
    if (value is! List) return const [];
    return value
        .whereType<Map>()
        .map((item) => Map<String, dynamic>.from(item))
        .toList();
  }
}

class HomeBannerModel extends HomeBanner {
  const HomeBannerModel({
    required super.id,
    required super.title,
    required super.subtitle,
    required super.imagePath,
    required super.ctaText,
    required super.ctaType,
    required super.ctaTarget,
  });

  factory HomeBannerModel.fromJson(Map<String, dynamic> json) {
    return HomeBannerModel(
      id: '${json['id'] ?? ''}',
      title: '${json['title'] ?? ''}',
      subtitle: '${json['subtitle'] ?? ''}',
      imagePath: '${json['image_path'] ?? ''}',
      ctaText: '${json['cta_text'] ?? ''}',
      ctaType: '${json['cta_type'] ?? 'none'}',
      ctaTarget: '${json['cta_target'] ?? ''}',
    );
  }
}

class HomeCategoryModel extends HomeCategory {
  const HomeCategoryModel({
    required super.id,
    required super.name,
    required super.type,
    required super.icon,
    required super.color,
    required super.targetType,
    required super.targetValue,
  });

  factory HomeCategoryModel.fromJson(Map<String, dynamic> json) {
    return HomeCategoryModel(
      id: '${json['id'] ?? ''}',
      name: '${json['name'] ?? ''}',
      type: '${json['type'] ?? ''}',
      icon: '${json['icon'] ?? ''}',
      color: '${json['color'] ?? '#5B2EFF'}',
      targetType: '${json['target_type'] ?? ''}',
      targetValue: '${json['target_value'] ?? ''}',
    );
  }
}

class HomeProductModel extends HomeProduct {
  const HomeProductModel({
    required super.id,
    required super.code,
    required super.name,
    required super.category,
    required super.price,
    required super.stock,
    required super.imagePath,
    required super.soldQty,
  });

  factory HomeProductModel.fromJson(Map<String, dynamic> json) {
    return HomeProductModel(
      id: '${json['id'] ?? ''}',
      code: '${json['kode_produk'] ?? ''}',
      name: '${json['nama_produk'] ?? ''}',
      category: '${json['kategori'] ?? ''}',
      price: _int(json['harga_jual']),
      stock: _int(json['stok']),
      imagePath: '${json['image_path'] ?? ''}',
      soldQty: _int(json['sold_qty']),
    );
  }
}

class HomeServiceModel extends HomeService {
  const HomeServiceModel({
    required super.id,
    required super.name,
    required super.category,
    required super.petType,
    required super.startingPrice,
    required super.durationMinutes,
    required super.imagePath,
    required super.bookedCount,
  });

  factory HomeServiceModel.fromJson(Map<String, dynamic> json) {
    return HomeServiceModel(
      id: '${json['id'] ?? ''}',
      name: '${json['nama_layanan'] ?? ''}',
      category: '${json['kategori'] ?? ''}',
      petType: '${json['petType'] ?? ''}',
      startingPrice: _int(json['harga_mulai']),
      durationMinutes: _int(json['durasi_menit']),
      imagePath: '${json['image_path'] ?? ''}',
      bookedCount: _int(json['booked_count']),
    );
  }
}

int _int(dynamic value) {
  if (value is int) return value;
  if (value is double) return value.round();
  if (value is num) return value.toInt();
  return int.tryParse('$value') ?? 0;
}
