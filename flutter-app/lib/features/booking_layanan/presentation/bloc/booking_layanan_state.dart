part of 'booking_layanan_bloc.dart';

enum BookingLayananStatus { initial, loading, ready, success, failure }

class BookingLayananState extends Equatable {
  final BookingLayananStatus status;
  final BookingLayananData data;
  final BookingLayananResult? result;
  final int step;
  final String selectedPetId;
  final Set<String> selectedServiceIds;
  final Map<String, int> selectedPriceRuleIndexes;
  final String deliveryMode;
  final String selectedAddressId;
  final String paymentMethod;
  final String paymentProofPath;
  final DateTime bookingAt;
  final String notes;
  final bool isSubmitting;
  final String errorMessage;

  BookingLayananState({
    this.status = BookingLayananStatus.initial,
    this.data = const BookingLayananData.empty(),
    this.result,
    this.step = 1,
    this.selectedPetId = '',
    this.selectedServiceIds = const {},
    this.selectedPriceRuleIndexes = const {},
    this.deliveryMode = 'pickup',
    this.selectedAddressId = '',
    this.paymentMethod = 'qris',
    this.paymentProofPath = '',
    DateTime? bookingAt,
    this.notes = '',
    this.isSubmitting = false,
    this.errorMessage = '',
  }) : bookingAt = bookingAt ?? DateTime(2000);

  BookingPet? get selectedPet => data.pets
      .where((item) => item.id == selectedPetId)
      .cast<BookingPet?>()
      .firstOrNull;

  BookingAddress? get selectedAddress => data.addresses
      .where((item) => item.id == selectedAddressId)
      .cast<BookingAddress?>()
      .firstOrNull;

  List<BookingServiceItem> get selectedServices => data.services
      .where((item) => selectedServiceIds.contains(item.id))
      .toList(growable: false);

  BookingServicePriceRule? selectedPriceRuleFor(String serviceId) {
    final service = data.services
        .where((item) => item.id == serviceId)
        .cast<BookingServiceItem?>()
        .firstOrNull;
    final index = selectedPriceRuleIndexes[serviceId];
    if (service == null || index == null) return null;
    return service.prices
        .where((item) => item.index == index)
        .cast<BookingServicePriceRule?>()
        .firstOrNull;
  }

  bool get hasMissingCoatType => selectedServices.any(
        (service) =>
            service.requiresCoatType &&
            selectedPriceRuleFor(service.id) == null,
      );

  int get servicesSubtotal => selectedServices.fold<int>(
        0,
        (sum, item) =>
            sum + (selectedPriceRuleFor(item.id)?.price ?? item.startingPrice),
      );

  int get pickupFee =>
      deliveryMode == 'pickup' ? (data.deliveryQuote?.fee ?? 0) : 0;
  int get total => servicesSubtotal + pickupFee;

  BookingLayananState copyWith({
    BookingLayananStatus? status,
    BookingLayananData? data,
    BookingLayananResult? result,
    int? step,
    String? selectedPetId,
    Set<String>? selectedServiceIds,
    Map<String, int>? selectedPriceRuleIndexes,
    String? deliveryMode,
    String? selectedAddressId,
    String? paymentMethod,
    String? paymentProofPath,
    DateTime? bookingAt,
    String? notes,
    bool? isSubmitting,
    String? errorMessage,
  }) {
    return BookingLayananState(
      status: status ?? this.status,
      data: data ?? this.data,
      result: result ?? this.result,
      step: step ?? this.step,
      selectedPetId: selectedPetId ?? this.selectedPetId,
      selectedServiceIds: selectedServiceIds ?? this.selectedServiceIds,
      selectedPriceRuleIndexes:
          selectedPriceRuleIndexes ?? this.selectedPriceRuleIndexes,
      deliveryMode: deliveryMode ?? this.deliveryMode,
      selectedAddressId: selectedAddressId ?? this.selectedAddressId,
      paymentMethod: paymentMethod ?? this.paymentMethod,
      paymentProofPath: paymentProofPath ?? this.paymentProofPath,
      bookingAt: bookingAt ?? this.bookingAt,
      notes: notes ?? this.notes,
      isSubmitting: isSubmitting ?? this.isSubmitting,
      errorMessage: errorMessage ?? this.errorMessage,
    );
  }

  @override
  List<Object?> get props => [
        status,
        data,
        result,
        step,
        selectedPetId,
        selectedServiceIds,
        selectedPriceRuleIndexes,
        deliveryMode,
        selectedAddressId,
        paymentMethod,
        paymentProofPath,
        bookingAt,
        notes,
        isSubmitting,
        errorMessage,
      ];
}

extension _FirstOrNull<T> on Iterable<T> {
  T? get firstOrNull => isEmpty ? null : first;
}
