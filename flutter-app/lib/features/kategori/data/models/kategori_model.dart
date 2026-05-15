import 'package:pawcare/features/kategori/domain/entities/kategori.dart';

class KategoriModel extends KategoriData {
  const KategoriModel({
    required super.productCategories,
    required super.serviceCategories,
  });

  factory KategoriModel.fromJson(Map<String, dynamic> json) {
    return KategoriModel(
      productCategories: _list(json['productCategories'])
          .map(KategoriItemModel.fromJson)
          .toList(),
      serviceCategories: _list(json['serviceCategories'])
          .map(KategoriItemModel.fromJson)
          .toList(),
    );
  }
}

class KategoriItemModel extends KategoriItem {
  const KategoriItemModel({
    required super.id,
    required super.name,
    required super.type,
    required super.icon,
    required super.color,
    required super.description,
    required super.itemCount,
    required super.imagePath,
    required super.targetType,
    required super.targetValue,
  });

  factory KategoriItemModel.fromJson(Map<String, dynamic> json) {
    return KategoriItemModel(
      id: '${json['id'] ?? ''}',
      name: '${json['name'] ?? ''}',
      type: '${json['type'] ?? ''}',
      icon: '${json['icon'] ?? ''}',
      color: '${json['color'] ?? '#642cff'}',
      description: '${json['description'] ?? ''}',
      itemCount: _int(json['item_count']),
      imagePath: '${json['image_path'] ?? ''}',
      targetType: '${json['target_type'] ?? ''}',
      targetValue: '${json['target_value'] ?? ''}',
    );
  }
}

class CategoryDetailModel extends CategoryDetailData {
  const CategoryDetailModel({
    required super.categoryId,
    required super.categoryName,
    required super.categoryType,
    required super.products,
    required super.services,
  });

  factory CategoryDetailModel.fromProductJson({
    required String categoryId,
    required String categoryName,
    required dynamic value,
  }) {
    return CategoryDetailModel(
      categoryId: categoryId,
      categoryName: categoryName,
      categoryType: 'product',
      products: _list(value).map(CategoryProductModel.fromJson).toList(),
      services: const [],
    );
  }

  factory CategoryDetailModel.fromServiceJson({
    required String categoryId,
    required String categoryName,
    required dynamic value,
  }) {
    return CategoryDetailModel(
      categoryId: categoryId,
      categoryName: categoryName,
      categoryType: 'service',
      products: const [],
      services: _list(value).map(CategoryServiceModel.fromJson).toList(),
    );
  }
}

class CategoryProductModel extends CategoryProduct {
  const CategoryProductModel({
    required super.id,
    required super.name,
    required super.category,
    required super.price,
    required super.stock,
    required super.unit,
    required super.imagePath,
    required super.barcode,
    required super.status,
  });

  factory CategoryProductModel.fromJson(Map<String, dynamic> json) {
    return CategoryProductModel(
      id: '${json['id'] ?? json['_id'] ?? ''}',
      name: '${json['nama_produk'] ?? json['name'] ?? ''}',
      category: '${json['kategori'] ?? json['category'] ?? ''}',
      price: _int(json['harga_jual'] ?? json['price']),
      stock: _int(json['stok'] ?? json['stock']),
      unit: '${json['satuan'] ?? json['unit'] ?? 'pcs'}',
      imagePath: '${json['foto_produk'] ?? json['foto_url'] ?? ''}',
      barcode: '${json['barcode'] ?? ''}',
      status: '${json['status'] ?? ''}',
    );
  }
}

class CategoryServiceModel extends CategoryService {
  const CategoryServiceModel({
    required super.id,
    required super.name,
    required super.category,
    required super.petType,
    required super.description,
    required super.startingPrice,
    required super.durationMinutes,
    required super.imagePath,
    required super.status,
  });

  factory CategoryServiceModel.fromJson(Map<String, dynamic> json) {
    return CategoryServiceModel(
      id: '${json['id'] ?? json['_id'] ?? ''}',
      name: '${json['name'] ?? json['nama_layanan'] ?? ''}',
      category: '${json['category'] ?? ''}',
      petType: '${json['petType'] ?? ''}',
      description:
          '${json['shortDescription'] ?? json['description'] ?? ''}'.trim(),
      startingPrice: _int(json['startingPrice'] ?? json['harga_mulai']),
      durationMinutes: _int(json['durationMinutes']),
      imagePath: '${json['foto_layanan'] ?? ''}',
      status: '${json['status'] ?? ''}',
    );
  }
}

int _int(dynamic value) {
  if (value is int) return value;
  if (value is num) return value.toInt();
  return int.tryParse('$value') ?? 0;
}

List<Map<String, dynamic>> _list(dynamic value) {
  if (value is! List) return const [];
  return value
      .whereType<Map>()
      .map((item) => Map<String, dynamic>.from(item))
      .toList();
}
