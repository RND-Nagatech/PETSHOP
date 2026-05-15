import 'package:pawcare/features/keranjang/domain/entities/keranjang.dart';

class KeranjangModel extends Keranjang {
  const KeranjangModel({
    required super.id,
    required super.items,
    required super.totalItems,
    required super.selectedItems,
    required super.subtotal,
    required super.shippingFee,
    required super.total,
  });

  factory KeranjangModel.fromJson(Map<String, dynamic> json) {
    return KeranjangModel(
      id: '${json['id'] ?? ''}',
      items: _list(json['items']).map(KeranjangItemModel.fromJson).toList(),
      totalItems: _int(json['totalItems']),
      selectedItems: _int(json['selectedItems']),
      subtotal: _int(json['subtotal']),
      shippingFee: _int(json['shippingFee']),
      total: _int(json['total']),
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

class KeranjangItemModel extends KeranjangItem {
  const KeranjangItemModel({
    required super.productId,
    required super.code,
    required super.name,
    required super.category,
    required super.unit,
    required super.imagePath,
    required super.price,
    required super.stock,
    required super.qty,
    required super.selected,
    required super.subtotal,
  });

  factory KeranjangItemModel.fromJson(Map<String, dynamic> json) {
    return KeranjangItemModel(
      productId: '${json['productId'] ?? ''}',
      code: '${json['kode_produk'] ?? ''}',
      name: '${json['nama_produk'] ?? ''}',
      category: '${json['kategori'] ?? ''}',
      unit: '${json['satuan'] ?? 'pcs'}',
      imagePath: '${json['foto_url'] ?? json['foto_produk'] ?? ''}',
      price: _int(json['harga_jual']),
      stock: _int(json['stok']),
      qty: _int(json['qty']),
      selected: json['selected'] != false,
      subtotal: _int(json['subtotal']),
    );
  }
}

int _int(dynamic value) {
  if (value is int) return value;
  if (value is double) return value.round();
  if (value is num) return value.toInt();
  return int.tryParse('$value') ?? 0;
}
