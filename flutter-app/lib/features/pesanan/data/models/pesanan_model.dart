import 'package:pawcare/features/pesanan/domain/entities/pesanan.dart';

class PesananModel extends Pesanan {
  const PesananModel({
    required super.id,
    required super.noPesanan,
    required super.createdAt,
    required super.status,
    required super.paymentMethod,
    required super.paymentStatus,
    required super.customerName,
    required super.customerPhone,
    required super.paymentProofPath,
    required super.paymentExpiresAt,
    required super.cancelledAt,
    required super.cancellationReason,
    required super.shippingAddress,
    required super.subtotal,
    required super.shippingFee,
    required super.discount,
    required super.total,
    required super.items,
  });

  factory PesananModel.fromJson(Map<String, dynamic> json) {
    return PesananModel(
      id: '${json['id'] ?? json['_id'] ?? ''}',
      noPesanan: '${json['no_pesanan'] ?? '-'}',
      createdAt: '${json['createdAt'] ?? DateTime.now().toIso8601String()}',
      status: '${json['status'] ?? ''}',
      paymentMethod: '${json['paymentMethod'] ?? ''}',
      paymentStatus: '${json['paymentStatus'] ?? ''}',
      customerName: '${json['customerName'] ?? ''}',
      customerPhone: '${json['customerPhone'] ?? ''}',
      paymentProofPath: '${json['paymentProofPath'] ?? ''}',
      paymentExpiresAt: '${json['paymentExpiresAt'] ?? ''}',
      cancelledAt: '${json['cancelledAt'] ?? ''}',
      cancellationReason: '${json['cancellationReason'] ?? ''}',
      shippingAddress: _shippingAddress(json['shippingAddress']),
      subtotal: _int(json['subtotal']),
      shippingFee: _int(json['shippingFee']),
      discount: _int(json['discount']),
      total: _int(json['total']),
      items: _list(json['items'])
          .map((item) => PesananProduct(
                name: '${item['nama_produk'] ?? item['name'] ?? ''}',
                imagePath: '${item['foto_url'] ?? item['foto_produk'] ?? ''}',
                qty: _int(item['qty']),
                price: _int(item['harga_jual'] ?? item['price']),
              ))
          .toList(growable: false),
    );
  }
}

String _shippingAddress(dynamic value) {
  if (value is Map) return '${value['address'] ?? ''}';
  return '';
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
