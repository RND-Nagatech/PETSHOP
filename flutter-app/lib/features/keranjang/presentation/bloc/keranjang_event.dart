part of 'keranjang_bloc.dart';

sealed class KeranjangEvent extends Equatable {
  const KeranjangEvent();

  @override
  List<Object?> get props => [];
}

final class KeranjangRequested extends KeranjangEvent {
  const KeranjangRequested();
}

final class KeranjangItemAdded extends KeranjangEvent {
  final String productId;
  final int qty;

  const KeranjangItemAdded(this.productId, {this.qty = 1});

  @override
  List<Object?> get props => [productId, qty];
}

final class KeranjangItemQtyChanged extends KeranjangEvent {
  final String productId;
  final int qty;

  const KeranjangItemQtyChanged({required this.productId, required this.qty});

  @override
  List<Object?> get props => [productId, qty];
}

final class KeranjangItemSelectionChanged extends KeranjangEvent {
  final String productId;
  final bool selected;

  const KeranjangItemSelectionChanged({
    required this.productId,
    required this.selected,
  });

  @override
  List<Object?> get props => [productId, selected];
}

final class KeranjangItemRemoved extends KeranjangEvent {
  final String productId;

  const KeranjangItemRemoved(this.productId);

  @override
  List<Object?> get props => [productId];
}

final class KeranjangCleared extends KeranjangEvent {
  const KeranjangCleared();
}
