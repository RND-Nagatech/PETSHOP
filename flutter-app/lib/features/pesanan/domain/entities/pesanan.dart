import 'package:equatable/equatable.dart';

class Pesanan extends Equatable {
  final String id;
  final String noPesanan;
  final String createdAt;
  final String status;
  final String paymentMethod;
  final String paymentStatus;
  final String customerName;
  final String customerPhone;
  final String paymentProofPath;
  final String paymentExpiresAt;
  final String cancelledAt;
  final String cancellationReason;
  final String shippingAddress;
  final int subtotal;
  final int shippingFee;
  final int discount;
  final int total;
  final List<PesananProduct> items;

  const Pesanan({
    required this.id,
    required this.noPesanan,
    required this.createdAt,
    required this.status,
    required this.paymentMethod,
    required this.paymentStatus,
    required this.customerName,
    required this.customerPhone,
    required this.paymentProofPath,
    required this.paymentExpiresAt,
    required this.cancelledAt,
    required this.cancellationReason,
    required this.shippingAddress,
    required this.subtotal,
    required this.shippingFee,
    required this.discount,
    required this.total,
    required this.items,
  });

  @override
  List<Object?> get props => [
        id,
        noPesanan,
        createdAt,
        status,
        paymentMethod,
        paymentStatus,
        customerName,
        customerPhone,
        paymentProofPath,
        paymentExpiresAt,
        cancelledAt,
        cancellationReason,
        shippingAddress,
        subtotal,
        shippingFee,
        discount,
        total,
        items,
      ];
}

class PesananProduct extends Equatable {
  final String name;
  final String imagePath;
  final int qty;
  final int price;

  const PesananProduct({
    required this.name,
    required this.imagePath,
    required this.qty,
    required this.price,
  });

  @override
  List<Object?> get props => [name, imagePath, qty, price];
}
