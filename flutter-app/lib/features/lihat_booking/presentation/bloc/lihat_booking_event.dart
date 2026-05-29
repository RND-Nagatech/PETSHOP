part of 'lihat_booking_bloc.dart';

sealed class LihatBookingEvent extends Equatable {
  const LihatBookingEvent();

  @override
  List<Object?> get props => [];
}

class LihatBookingRequested extends LihatBookingEvent {
  const LihatBookingRequested();
}

class LihatBookingStatusChanged extends LihatBookingEvent {
  final String status;

  const LihatBookingStatusChanged(this.status);

  @override
  List<Object?> get props => [status];
}

class LihatBookingPaymentProofUploaded extends LihatBookingEvent {
  final String bookingId;
  final String path;

  const LihatBookingPaymentProofUploaded({
    required this.bookingId,
    required this.path,
  });

  @override
  List<Object?> get props => [bookingId, path];
}
