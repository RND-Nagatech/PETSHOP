part of 'keranjang_bloc.dart';

sealed class KeranjangState extends Equatable {
  final Keranjang keranjang;

  const KeranjangState(this.keranjang);

  @override
  List<Object?> get props => [keranjang];
}

final class KeranjangInitial extends KeranjangState {
  const KeranjangInitial() : super(const Keranjang.empty());
}

final class KeranjangLoading extends KeranjangState {
  const KeranjangLoading(super.keranjang);
}

final class KeranjangLoaded extends KeranjangState {
  const KeranjangLoaded(super.keranjang);
}

final class KeranjangActionLoading extends KeranjangState {
  const KeranjangActionLoading(super.keranjang);
}

final class KeranjangError extends KeranjangState {
  final String message;

  const KeranjangError({required this.message, required Keranjang keranjang})
      : super(keranjang);

  @override
  List<Object?> get props => [message, keranjang];
}
