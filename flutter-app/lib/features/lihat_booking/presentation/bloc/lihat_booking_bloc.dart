import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:pawcare/features/lihat_booking/domain/entities/lihat_booking.dart';
import 'package:pawcare/features/lihat_booking/domain/usecases/lihat_booking_usecase.dart';

part 'lihat_booking_event.dart';
part 'lihat_booking_state.dart';

class LihatBookingBloc extends Bloc<LihatBookingEvent, LihatBookingState> {
  final GetLihatBookingsUseCase getBookingsUseCase;
  final UploadLihatBookingPaymentProofUseCase uploadPaymentProofUseCase;

  LihatBookingBloc({
    required this.getBookingsUseCase,
    required this.uploadPaymentProofUseCase,
  }) : super(const LihatBookingState()) {
    on<LihatBookingRequested>(_onRequested);
    on<LihatBookingStatusChanged>(_onStatusChanged);
    on<LihatBookingPaymentProofUploaded>(_onPaymentProofUploaded);
  }

  Future<void> _onRequested(
    LihatBookingRequested event,
    Emitter<LihatBookingState> emit,
  ) async {
    emit(state.copyWith(
      status: LihatBookingLoadStatus.loading,
      errorMessage: '',
      successMessage: '',
    ));
    final result = await getBookingsUseCase(status: state.filterStatus);
    result.fold(
      (failure) => emit(state.copyWith(
        status: LihatBookingLoadStatus.failure,
        errorMessage: failure.message,
      )),
      (bookings) => emit(state.copyWith(
        status: LihatBookingLoadStatus.success,
        bookings: bookings,
      )),
    );
  }

  void _onStatusChanged(
    LihatBookingStatusChanged event,
    Emitter<LihatBookingState> emit,
  ) {
    emit(state.copyWith(filterStatus: event.status));
    add(const LihatBookingRequested());
  }

  Future<void> _onPaymentProofUploaded(
    LihatBookingPaymentProofUploaded event,
    Emitter<LihatBookingState> emit,
  ) async {
    if (state.payingBookingId.isNotEmpty) return;
    emit(state.copyWith(
      payingBookingId: event.bookingId,
      errorMessage: '',
      successMessage: '',
    ));

    final result = await uploadPaymentProofUseCase(
      id: event.bookingId,
      paymentProofPath: event.path,
    );

    result.fold(
      (failure) => emit(state.copyWith(
        payingBookingId: '',
        errorMessage: failure.message,
      )),
      (updatedBooking) {
        final nextBookings = state.bookings
            .map((booking) =>
                booking.id == updatedBooking.id ? updatedBooking : booking)
            .toList(growable: false);
        emit(state.copyWith(
          payingBookingId: '',
          bookings: nextBookings,
          successMessage: 'Bukti pembayaran booking berhasil diupload.',
        ));
      },
    );
  }
}
