part of 'pesanan_bloc.dart';

enum PesananLoadStatus { initial, loading, success, failure }

class PesananState extends Equatable {
  final PesananLoadStatus status;
  final List<Pesanan> orders;
  final String filterStatus;
  final String errorMessage;
  final String successMessage;
  final String payingOrderId;

  const PesananState({
    this.status = PesananLoadStatus.initial,
    this.orders = const [],
    this.filterStatus = 'all',
    this.errorMessage = '',
    this.successMessage = '',
    this.payingOrderId = '',
  });

  PesananState copyWith({
    PesananLoadStatus? status,
    List<Pesanan>? orders,
    String? filterStatus,
    String? errorMessage,
    String? successMessage,
    String? payingOrderId,
  }) {
    return PesananState(
      status: status ?? this.status,
      orders: orders ?? this.orders,
      filterStatus: filterStatus ?? this.filterStatus,
      errorMessage: errorMessage ?? this.errorMessage,
      successMessage: successMessage ?? this.successMessage,
      payingOrderId: payingOrderId ?? this.payingOrderId,
    );
  }

  @override
  List<Object?> get props => [
        status,
        orders,
        filterStatus,
        errorMessage,
        successMessage,
        payingOrderId,
      ];
}
