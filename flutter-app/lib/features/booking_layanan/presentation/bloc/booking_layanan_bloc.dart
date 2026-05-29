import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:pawcare/features/booking_layanan/domain/entities/booking_layanan.dart';
import 'package:pawcare/features/booking_layanan/domain/usecases/booking_layanan_usecase.dart';

part 'booking_layanan_event.dart';
part 'booking_layanan_state.dart';

class BookingLayananBloc
    extends Bloc<BookingLayananEvent, BookingLayananState> {
  final GetBookingLayananOptionsUseCase getOptionsUseCase;
  final CreateBookingLayananUseCase createBookingUseCase;

  BookingLayananBloc({
    required this.getOptionsUseCase,
    required this.createBookingUseCase,
  }) : super(BookingLayananState()) {
    on<BookingLayananRequested>(_onRequested);
    on<BookingLayananPetSelected>(_onPetSelected);
    on<BookingLayananServiceToggled>(_onServiceToggled);
    on<BookingLayananPriceRuleSelected>(_onPriceRuleSelected);
    on<BookingLayananDeliveryModeChanged>(_onDeliveryModeChanged);
    on<BookingLayananAddressSelected>(_onAddressSelected);
    on<BookingLayananPaymentChanged>(_onPaymentChanged);
    on<BookingLayananPaymentProofChanged>(_onPaymentProofChanged);
    on<BookingLayananPaymentProofCleared>(_onPaymentProofCleared);
    on<BookingLayananScheduleChanged>(_onScheduleChanged);
    on<BookingLayananNotesChanged>(_onNotesChanged);
    on<BookingLayananStepChanged>(_onStepChanged);
    on<BookingLayananSubmitted>(_onSubmitted);
  }

  Future<void> _onRequested(
    BookingLayananRequested event,
    Emitter<BookingLayananState> emit,
  ) async {
    emit(
        state.copyWith(status: BookingLayananStatus.loading, errorMessage: ''));
    final result = await getOptionsUseCase();
    result.fold(
      (failure) => emit(state.copyWith(
        status: BookingLayananStatus.failure,
        errorMessage: failure.message,
      )),
      (data) {
        final initialPetId = data.pets.isNotEmpty ? data.pets.first.id : '';
        final initialAddressId = data.primaryAddress?.id ?? '';
        final serviceIds = <String>{};
        final selectedPriceRuleIndexes = <String, int>{};
        if (event.initialServiceId?.isNotEmpty == true) {
          serviceIds.add(event.initialServiceId!);
        }
        for (final service in data.services) {
          if (service.pricingType == 'by_coat' && service.prices.length == 1) {
            selectedPriceRuleIndexes[service.id] = service.prices.first.index;
          }
        }
        emit(state.copyWith(
          status: BookingLayananStatus.ready,
          data: data,
          selectedPetId: initialPetId,
          selectedAddressId: initialAddressId,
          selectedServiceIds: serviceIds,
          selectedPriceRuleIndexes: selectedPriceRuleIndexes,
          bookingAt: DateTime.now().add(const Duration(days: 1)),
        ));
      },
    );
  }

  void _onPetSelected(
    BookingLayananPetSelected event,
    Emitter<BookingLayananState> emit,
  ) =>
      emit(state.copyWith(selectedPetId: event.petId));

  void _onServiceToggled(
    BookingLayananServiceToggled event,
    Emitter<BookingLayananState> emit,
  ) {
    final next = Set<String>.from(state.selectedServiceIds);
    final priceRules = Map<String, int>.from(state.selectedPriceRuleIndexes);
    if (next.contains(event.serviceId)) {
      next.remove(event.serviceId);
      priceRules.remove(event.serviceId);
    } else {
      next.add(event.serviceId);
      final service = state.data.services
          .where((item) => item.id == event.serviceId)
          .cast<BookingServiceItem?>()
          .firstOrNull;
      if (service?.pricingType == 'by_coat' && service!.prices.length == 1) {
        priceRules[event.serviceId] = service.prices.first.index;
      }
    }
    emit(state.copyWith(
      selectedServiceIds: next,
      selectedPriceRuleIndexes: priceRules,
    ));
  }

  void _onPriceRuleSelected(
    BookingLayananPriceRuleSelected event,
    Emitter<BookingLayananState> emit,
  ) {
    final next = Map<String, int>.from(state.selectedPriceRuleIndexes);
    next[event.serviceId] = event.ruleIndex;
    emit(state.copyWith(selectedPriceRuleIndexes: next));
  }

  void _onDeliveryModeChanged(
    BookingLayananDeliveryModeChanged event,
    Emitter<BookingLayananState> emit,
  ) =>
      emit(state.copyWith(deliveryMode: event.mode));

  void _onAddressSelected(
    BookingLayananAddressSelected event,
    Emitter<BookingLayananState> emit,
  ) =>
      emit(state.copyWith(selectedAddressId: event.addressId));

  void _onPaymentChanged(
    BookingLayananPaymentChanged event,
    Emitter<BookingLayananState> emit,
  ) =>
      emit(state.copyWith(paymentMethod: event.method));

  void _onPaymentProofChanged(
    BookingLayananPaymentProofChanged event,
    Emitter<BookingLayananState> emit,
  ) =>
      emit(state.copyWith(paymentProofPath: event.path, errorMessage: ''));

  void _onPaymentProofCleared(
    BookingLayananPaymentProofCleared event,
    Emitter<BookingLayananState> emit,
  ) =>
      emit(state.copyWith(paymentProofPath: '', errorMessage: ''));

  void _onScheduleChanged(
    BookingLayananScheduleChanged event,
    Emitter<BookingLayananState> emit,
  ) =>
      emit(state.copyWith(bookingAt: event.bookingAt));

  void _onNotesChanged(
    BookingLayananNotesChanged event,
    Emitter<BookingLayananState> emit,
  ) =>
      emit(state.copyWith(notes: event.notes));

  void _onStepChanged(
    BookingLayananStepChanged event,
    Emitter<BookingLayananState> emit,
  ) =>
      emit(state.copyWith(step: event.step.clamp(1, 3)));

  Future<void> _onSubmitted(
    BookingLayananSubmitted event,
    Emitter<BookingLayananState> emit,
  ) async {
    if (state.isSubmitting) return;
    if (state.selectedPetId.isEmpty) {
      emit(state.copyWith(errorMessage: 'Pilih hewan terlebih dahulu.'));
      return;
    }
    if (state.selectedServiceIds.isEmpty) {
      emit(state.copyWith(errorMessage: 'Pilih minimal satu layanan.'));
      return;
    }
    if (state.hasMissingCoatType) {
      emit(state.copyWith(errorMessage: 'Pilih tipe bulu terlebih dahulu.'));
      return;
    }
    if (state.deliveryMode == 'pickup' && state.selectedAddressId.isEmpty) {
      emit(state.copyWith(errorMessage: 'Pilih alamat penjemputan.'));
      return;
    }
    if (state.paymentMethod == 'qris' && state.paymentProofPath.isEmpty) {
      emit(state.copyWith(errorMessage: 'Upload bukti pembayaran QRIS dulu.'));
      return;
    }

    emit(state.copyWith(isSubmitting: true, errorMessage: ''));
    final result = await createBookingUseCase(
      petId: state.selectedPetId,
      serviceIds: state.selectedServiceIds.toList(growable: false),
      selectedPriceRuleIndexes: state.selectedPriceRuleIndexes,
      bookingAt: state.bookingAt,
      deliveryMode: state.deliveryMode,
      addressId:
          state.deliveryMode == 'pickup' ? state.selectedAddressId : null,
      paymentMethod: state.paymentMethod,
      paymentProofPath: state.paymentProofPath,
      notes: state.notes,
    );

    result.fold(
      (failure) => emit(state.copyWith(
        isSubmitting: false,
        errorMessage: failure.message,
      )),
      (booking) => emit(state.copyWith(
        isSubmitting: false,
        status: BookingLayananStatus.success,
        step: 3,
        result: booking,
      )),
    );
  }
}
