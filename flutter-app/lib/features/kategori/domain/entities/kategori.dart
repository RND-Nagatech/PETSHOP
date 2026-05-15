import 'package:equatable/equatable.dart';

class KategoriData extends Equatable {
  final List<KategoriItem> productCategories;
  final List<KategoriItem> serviceCategories;

  const KategoriData({
    required this.productCategories,
    required this.serviceCategories,
  });

  const KategoriData.empty()
      : productCategories = const [],
        serviceCategories = const [];

  @override
  List<Object?> get props => [productCategories, serviceCategories];
}

class KategoriItem extends Equatable {
  final String id;
  final String name;
  final String type;
  final String icon;
  final String color;
  final String description;
  final int itemCount;
  final String imagePath;
  final String targetType;
  final String targetValue;

  const KategoriItem({
    required this.id,
    required this.name,
    required this.type,
    required this.icon,
    required this.color,
    required this.description,
    required this.itemCount,
    required this.imagePath,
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
        description,
        itemCount,
        imagePath,
        targetType,
        targetValue,
      ];
}

class CategoryDetailData extends Equatable {
  final String categoryId;
  final String categoryName;
  final String categoryType;
  final List<CategoryProduct> products;
  final List<CategoryService> services;

  const CategoryDetailData({
    required this.categoryId,
    required this.categoryName,
    required this.categoryType,
    required this.products,
    required this.services,
  });

  const CategoryDetailData.empty({
    this.categoryId = '',
    this.categoryName = '',
    this.categoryType = 'product',
  })  : products = const [],
        services = const [];

  @override
  List<Object?> get props => [
        categoryId,
        categoryName,
        categoryType,
        products,
        services,
      ];
}

class CategoryProduct extends Equatable {
  final String id;
  final String name;
  final String category;
  final int price;
  final int stock;
  final String unit;
  final String imagePath;
  final String barcode;
  final String status;

  const CategoryProduct({
    required this.id,
    required this.name,
    required this.category,
    required this.price,
    required this.stock,
    required this.unit,
    required this.imagePath,
    required this.barcode,
    required this.status,
  });

  @override
  List<Object?> get props => [
        id,
        name,
        category,
        price,
        stock,
        unit,
        imagePath,
        barcode,
        status,
      ];
}

class CategoryService extends Equatable {
  final String id;
  final String name;
  final String category;
  final String petType;
  final String description;
  final int startingPrice;
  final int durationMinutes;
  final String imagePath;
  final String status;

  const CategoryService({
    required this.id,
    required this.name,
    required this.category,
    required this.petType,
    required this.description,
    required this.startingPrice,
    required this.durationMinutes,
    required this.imagePath,
    required this.status,
  });

  @override
  List<Object?> get props => [
        id,
        name,
        category,
        petType,
        description,
        startingPrice,
        durationMinutes,
        imagePath,
        status,
      ];
}
