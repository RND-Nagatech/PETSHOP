part of 'pesanan_bloc.dart';

sealed class PesananEvent extends Equatable {
  const PesananEvent();

  @override
  List<Object?> get props => [];
}

class PesananRequested extends PesananEvent {
  const PesananRequested();
}

class PesananStatusChanged extends PesananEvent {
  final String status;

  const PesananStatusChanged(this.status);

  @override
  List<Object?> get props => [status];
}

class PesananPaymentProofUploaded extends PesananEvent {
  final String orderId;
  final String path;

  const PesananPaymentProofUploaded({
    required this.orderId,
    required this.path,
  });

  @override
  List<Object?> get props => [orderId, path];
}
