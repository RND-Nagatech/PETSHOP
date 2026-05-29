part of 'booking_layanan_bloc.dart';

sealed class BookingLayananEvent extends Equatable {
  const BookingLayananEvent();

  @override
  List<Object?> get props => [];
}

class BookingLayananRequested extends BookingLayananEvent {
  final String? initialServiceId;

  const BookingLayananRequested({this.initialServiceId});

  @override
  List<Object?> get props => [initialServiceId];
}

class BookingLayananPetSelected extends BookingLayananEvent {
  final String petId;
  const BookingLayananPetSelected(this.petId);
  @override
  List<Object?> get props => [petId];
}

class BookingLayananServiceToggled extends BookingLayananEvent {
  final String serviceId;
  const BookingLayananServiceToggled(this.serviceId);
  @override
  List<Object?> get props => [serviceId];
}

class BookingLayananPriceRuleSelected extends BookingLayananEvent {
  final String serviceId;
  final int ruleIndex;

  const BookingLayananPriceRuleSelected({
    required this.serviceId,
    required this.ruleIndex,
  });

  @override
  List<Object?> get props => [serviceId, ruleIndex];
}

class BookingLayananDeliveryModeChanged extends BookingLayananEvent {
  final String mode;
  const BookingLayananDeliveryModeChanged(this.mode);
  @override
  List<Object?> get props => [mode];
}

class BookingLayananAddressSelected extends BookingLayananEvent {
  final String addressId;
  const BookingLayananAddressSelected(this.addressId);
  @override
  List<Object?> get props => [addressId];
}

class BookingLayananPaymentChanged extends BookingLayananEvent {
  final String method;
  const BookingLayananPaymentChanged(this.method);
  @override
  List<Object?> get props => [method];
}

class BookingLayananPaymentProofChanged extends BookingLayananEvent {
  final String path;
  const BookingLayananPaymentProofChanged(this.path);
  @override
  List<Object?> get props => [path];
}

class BookingLayananPaymentProofCleared extends BookingLayananEvent {
  const BookingLayananPaymentProofCleared();
}

class BookingLayananScheduleChanged extends BookingLayananEvent {
  final DateTime bookingAt;
  const BookingLayananScheduleChanged(this.bookingAt);
  @override
  List<Object?> get props => [bookingAt];
}

class BookingLayananNotesChanged extends BookingLayananEvent {
  final String notes;
  const BookingLayananNotesChanged(this.notes);
  @override
  List<Object?> get props => [notes];
}

class BookingLayananStepChanged extends BookingLayananEvent {
  final int step;
  const BookingLayananStepChanged(this.step);
  @override
  List<Object?> get props => [step];
}

class BookingLayananSubmitted extends BookingLayananEvent {
  const BookingLayananSubmitted();
}
