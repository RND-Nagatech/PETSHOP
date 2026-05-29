import 'package:pawcare/features/checkout/domain/entities/checkout.dart';

class CheckoutModel extends CheckoutData {
  const CheckoutModel({
    required super.address,
    required super.deliveryQuote,
    required super.items,
    required super.subtotal,
    required super.shippingFee,
    required super.discount,
    required super.total,
  });

  factory CheckoutModel.fromSources({
    required Map<String, dynamic> cart,
    required Map<String, dynamic> account,
  }) {
    final selectedItems = _list(cart['items'])
        .where((item) => item['selected'] != false)
        .map(CheckoutItemModel.fromJson)
        .toList(growable: false);
    final primaryAddress = _primaryAddress(account);
    final deliveryQuote = account['deliveryQuote'] == null
        ? null
        : CheckoutDeliveryQuoteModel.fromJson(_map(account['deliveryQuote']));
    final shippingFee = deliveryQuote?.fee ?? _int(cart['shippingFee']);
    final subtotal = selectedItems.fold<int>(
      0,
      (sum, item) => sum + item.subtotal,
    );

    return CheckoutModel(
      address: primaryAddress,
      deliveryQuote: deliveryQuote,
      items: selectedItems,
      subtotal: subtotal,
      shippingFee: shippingFee,
      discount: 0,
      total: subtotal + shippingFee,
    );
  }

  static CheckoutAddress? _primaryAddress(Map<String, dynamic> account) {
    final customer = _map(account['customer']);
    final user = _map(account['user']);
    final addresses = _list(customer['address_book']);
    final selected = addresses.cast<Map<String, dynamic>?>().firstWhere(
          (item) => item?['is_primary'] == true,
          orElse: () => addresses.isEmpty ? null : addresses.first,
        );

    if (selected != null && '${selected['address'] ?? ''}'.isNotEmpty) {
      return CheckoutAddressModel.fromJson(
        selected,
        receiverName: '${customer['nama_customer'] ?? user['fullName'] ?? ''}',
        receiverPhone: '${customer['no_hp'] ?? user['phone'] ?? ''}',
      );
    }

    final address = '${customer['alamat'] ?? ''}';
    if (address.isEmpty) return null;

    return CheckoutAddress(
      id: '',
      label: '${customer['address_label'] ?? 'Alamat Utama'}',
      receiverName: '${customer['nama_customer'] ?? user['fullName'] ?? ''}',
      receiverPhone: '${customer['no_hp'] ?? user['phone'] ?? ''}',
      address: address,
      latitude: _double(customer['address_latitude']),
      longitude: _double(customer['address_longitude']),
      distanceKm: _double(customer['address_distance_km']) ?? 0,
      isPrimary: true,
    );
  }
}

class CheckoutAddressModel extends CheckoutAddress {
  const CheckoutAddressModel({
    required super.id,
    required super.label,
    required super.receiverName,
    required super.receiverPhone,
    required super.address,
    required super.latitude,
    required super.longitude,
    required super.distanceKm,
    required super.isPrimary,
  });

  factory CheckoutAddressModel.fromJson(
    Map<String, dynamic> json, {
    required String receiverName,
    required String receiverPhone,
  }) {
    return CheckoutAddressModel(
      id: '${json['id'] ?? ''}',
      label: '${json['label'] ?? 'Rumah'}',
      receiverName: receiverName,
      receiverPhone: receiverPhone,
      address: '${json['address'] ?? ''}',
      latitude: _double(json['latitude']),
      longitude: _double(json['longitude']),
      distanceKm: _double(json['distance_km']) ?? 0,
      isPrimary: json['is_primary'] == true,
    );
  }
}

class CheckoutItemModel extends CheckoutItem {
  const CheckoutItemModel({
    required super.productId,
    required super.name,
    required super.category,
    required super.unit,
    required super.imagePath,
    required super.price,
    required super.qty,
    required super.subtotal,
  });

  factory CheckoutItemModel.fromJson(Map<String, dynamic> json) {
    final qty = _int(json['qty']);
    final price = _int(json['harga_jual'] ?? json['price']);
    return CheckoutItemModel(
      productId: '${json['productId'] ?? ''}',
      name: '${json['nama_produk'] ?? json['name'] ?? ''}',
      category: '${json['kategori'] ?? json['category'] ?? 'Produk'}',
      unit: '${json['satuan'] ?? json['unit'] ?? 'pcs'}',
      imagePath: '${json['foto_url'] ?? json['foto_produk'] ?? ''}',
      price: price,
      qty: qty,
      subtotal: _int(json['subtotal'] ?? price * qty),
    );
  }
}

class CheckoutDeliveryQuoteModel extends CheckoutDeliveryQuote {
  const CheckoutDeliveryQuoteModel({
    required super.enabled,
    required super.distanceKm,
    required super.freeDeliveryRadiusKm,
    required super.chargeableDistanceKm,
    required super.isFree,
    required super.fee,
    required super.currency,
  });

  factory CheckoutDeliveryQuoteModel.fromJson(Map<String, dynamic> json) {
    return CheckoutDeliveryQuoteModel(
      enabled: json['enabled'] == true,
      distanceKm: _double(json['distanceKm']) ?? 0,
      freeDeliveryRadiusKm: _double(json['freeDeliveryRadiusKm']) ?? 0,
      chargeableDistanceKm: _double(json['chargeableDistanceKm']) ?? 0,
      isFree: json['isFree'] == true,
      fee: _int(json['fee']),
      currency: '${json['currency'] ?? 'IDR'}',
    );
  }
}

class CheckoutOrderModel extends CheckoutOrder {
  const CheckoutOrderModel({
    required super.id,
    required super.invoiceNo,
    required super.date,
    required super.paymentMethod,
    required super.shippingFee,
    required super.total,
  });

  factory CheckoutOrderModel.fromJson(Map<String, dynamic> json) {
    return CheckoutOrderModel(
      id: '${json['id'] ?? json['_id'] ?? ''}',
      invoiceNo:
          '${json['no_pesanan'] ?? json['no_transaksi'] ?? json['invoiceNo'] ?? '-'}',
      date:
          '${json['tanggal'] ?? json['createdAt'] ?? DateTime.now().toIso8601String()}',
      paymentMethod:
          '${json['paymentMethod'] ?? json['metode_pembayaran'] ?? ''}',
      shippingFee: _int(json['shippingFee'] ?? json['ongkos_kirim']),
      total: _int(json['total']),
    );
  }
}

Map<String, dynamic> _map(dynamic value) {
  if (value is Map<String, dynamic>) return value;
  if (value is Map) return Map<String, dynamic>.from(value);
  return <String, dynamic>{};
}

List<Map<String, dynamic>> _list(dynamic value) {
  if (value is! List) return const [];
  return value
      .whereType<Map>()
      .map((item) => Map<String, dynamic>.from(item))
      .toList(growable: false);
}

int _int(dynamic value) {
  if (value is int) return value;
  if (value is num) return value.toInt();
  return int.tryParse('$value') ?? 0;
}

double? _double(dynamic value) {
  if (value == null) return null;
  if (value is num) return value.toDouble();
  return double.tryParse('$value');
}
