import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';
import 'package:pawcare/features/akun/domain/entities/akun.dart';
import 'package:pawcare/features/akun/domain/usecases/akun_usecase.dart';

part 'akun_event.dart';
part 'akun_state.dart';

class AkunBloc extends Bloc<AkunEvent, AkunState> {
  final GetAkunUseCase getAkunUseCase;
  final UpdateAkunProfileUseCase updateProfileUseCase;
  final UpdateAkunAddressUseCase updateAddressUseCase;
  final CreateAkunAddressUseCase createAddressUseCase;
  final UpdateAkunAddressItemUseCase updateAddressItemUseCase;
  final SetPrimaryAkunAddressUseCase setPrimaryAddressUseCase;
  final DeleteAkunAddressUseCase deleteAddressUseCase;
  final CreateAkunPetUseCase createPetUseCase;
  final UpdateAkunPetUseCase updatePetUseCase;
  final DeleteAkunPetUseCase deletePetUseCase;
  final LogoutAkunUseCase logoutUseCase;

  AkunBloc({
    required this.getAkunUseCase,
    required this.updateProfileUseCase,
    required this.updateAddressUseCase,
    required this.createAddressUseCase,
    required this.updateAddressItemUseCase,
    required this.setPrimaryAddressUseCase,
    required this.deleteAddressUseCase,
    required this.createPetUseCase,
    required this.updatePetUseCase,
    required this.deletePetUseCase,
    required this.logoutUseCase,
  }) : super(const AkunInitial()) {
    on<AkunRequested>(_onRequested);
    on<AkunProfileUpdated>(_onProfileUpdated);
    on<AkunAddressUpdated>(_onAddressUpdated);
    on<AkunAddressCreated>(_onAddressCreated);
    on<AkunAddressItemUpdated>(_onAddressItemUpdated);
    on<AkunAddressPrimarySet>(_onAddressPrimarySet);
    on<AkunAddressDeleted>(_onAddressDeleted);
    on<AkunPetCreated>(_onPetCreated);
    on<AkunPetUpdated>(_onPetUpdated);
    on<AkunPetDeleted>(_onPetDeleted);
    on<AkunLoggedOut>(_onLoggedOut);
  }

  Future<void> _onAddressCreated(
    AkunAddressCreated event,
    Emitter<AkunState> emit,
  ) async {
    emit(AkunActionLoading(state.data));
    final result = await createAddressUseCase(event.data);
    _emitResult(result, emit);
  }

  Future<void> _onAddressItemUpdated(
    AkunAddressItemUpdated event,
    Emitter<AkunState> emit,
  ) async {
    emit(AkunActionLoading(state.data));
    final result = await updateAddressItemUseCase(event.addressId, event.data);
    _emitResult(result, emit);
  }

  Future<void> _onAddressPrimarySet(
    AkunAddressPrimarySet event,
    Emitter<AkunState> emit,
  ) async {
    emit(AkunActionLoading(state.data));
    final result = await setPrimaryAddressUseCase(event.addressId);
    _emitResult(result, emit);
  }

  Future<void> _onAddressDeleted(
    AkunAddressDeleted event,
    Emitter<AkunState> emit,
  ) async {
    emit(AkunActionLoading(state.data));
    final result = await deleteAddressUseCase(event.addressId);
    _emitResult(result, emit);
  }

  Future<void> _onRequested(
      AkunRequested event, Emitter<AkunState> emit) async {
    emit(AkunLoading(state.data));
    final result = await getAkunUseCase();
    result.fold(
      (failure) => emit(AkunError(message: failure.message, data: state.data)),
      (data) => emit(AkunLoaded(data)),
    );
  }

  Future<void> _onProfileUpdated(
    AkunProfileUpdated event,
    Emitter<AkunState> emit,
  ) async {
    emit(AkunActionLoading(state.data));
    final result = await updateProfileUseCase(
      fullName: event.fullName,
      email: event.email,
      phone: event.phone,
      gender: event.gender,
    );
    _emitResult(result, emit);
  }

  Future<void> _onAddressUpdated(
    AkunAddressUpdated event,
    Emitter<AkunState> emit,
  ) async {
    emit(AkunActionLoading(state.data));
    final result = await updateAddressUseCase(
      address: event.address,
      label: event.label,
      distanceKm: event.distanceKm,
    );
    _emitResult(result, emit);
  }

  Future<void> _onPetCreated(
    AkunPetCreated event,
    Emitter<AkunState> emit,
  ) async {
    emit(AkunActionLoading(state.data));
    final result = await createPetUseCase(event.data);
    _emitResult(result, emit);
  }

  Future<void> _onPetUpdated(
    AkunPetUpdated event,
    Emitter<AkunState> emit,
  ) async {
    emit(AkunActionLoading(state.data));
    final result = await updatePetUseCase(event.petId, event.data);
    _emitResult(result, emit);
  }

  Future<void> _onPetDeleted(
    AkunPetDeleted event,
    Emitter<AkunState> emit,
  ) async {
    emit(AkunActionLoading(state.data));
    final result = await deletePetUseCase(event.petId);
    _emitResult(result, emit);
  }

  Future<void> _onLoggedOut(
    AkunLoggedOut event,
    Emitter<AkunState> emit,
  ) async {
    await logoutUseCase();
    emit(const AkunLoggedOutState());
  }

  void _emitResult(dynamic result, Emitter<AkunState> emit) {
    result.fold(
      (failure) => emit(AkunError(message: failure.message, data: state.data)),
      (data) => emit(AkunLoaded(data)),
    );
  }
}
