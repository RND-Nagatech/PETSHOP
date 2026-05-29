part of 'lihat_booking_bloc.dart';

enum LihatBookingLoadStatus { initial, loading, success, failure }

class LihatBookingState extends Equatable {
  final LihatBookingLoadStatus status;
  final List<LihatBooking> bookings;
  final String filterStatus;
  final String payingBookingId;
  final String errorMessage;
  final String successMessage;

  const LihatBookingState({
    this.status = LihatBookingLoadStatus.initial,
    this.bookings = const [],
    this.filterStatus = 'all',
    this.payingBookingId = '',
    this.errorMessage = '',
    this.successMessage = '',
  });

  LihatBookingState copyWith({
    LihatBookingLoadStatus? status,
    List<LihatBooking>? bookings,
    String? filterStatus,
    String? payingBookingId,
    String? errorMessage,
    String? successMessage,
  }) {
    return LihatBookingState(
      status: status ?? this.status,
      bookings: bookings ?? this.bookings,
      filterStatus: filterStatus ?? this.filterStatus,
      payingBookingId: payingBookingId ?? this.payingBookingId,
      errorMessage: errorMessage ?? this.errorMessage,
      successMessage: successMessage ?? this.successMessage,
    );
  }

  @override
  List<Object?> get props => [
        status,
        bookings,
        filterStatus,
        payingBookingId,
        errorMessage,
        successMessage,
      ];
}
