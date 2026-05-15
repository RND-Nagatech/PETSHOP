import 'package:equatable/equatable.dart';

class Keranjang extends Equatable {
  final String id;
  final List<KeranjangItem> items;
  final int totalItems;
  final int selectedItems;
  final int subtotal;
  final int shippingFee;
  final int total;

  const Keranjang({
    required this.id,
    required this.items,
    required this.totalItems,
    required this.selectedItems,
    required this.subtotal,
    required this.shippingFee,
    required this.total,
  });

  const Keranjang.empty()
      : id = '',
        items = const [],
        totalItems = 0,
        selectedItems = 0,
        subtotal = 0,
        shippingFee = 0,
        total = 0;

  @override
  List<Object?> get props => [
        id,
        items,
        totalItems,
        selectedItems,
        subtotal,
        shippingFee,
        total,
      ];
}

class KeranjangItem extends Equatable {
  final String productId;
  final String code;
  final String name;
  final String category;
  final String unit;
  final String imagePath;
  final int price;
  final int stock;
  final int qty;
  final bool selected;
  final int subtotal;

  const KeranjangItem({
    required this.productId,
    required this.code,
    required this.name,
    required this.category,
    required this.unit,
    required this.imagePath,
    required this.price,
    required this.stock,
    required this.qty,
    required this.selected,
    required this.subtotal,
  });

  @override
  List<Object?> get props => [
        productId,
        code,
        name,
        category,
        unit,
        imagePath,
        price,
        stock,
        qty,
        selected,
        subtotal,
      ];
}
