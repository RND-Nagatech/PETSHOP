part of 'akun_bloc.dart';

sealed class AkunState extends Equatable {
  final AkunData data;
  const AkunState(this.data);

  @override
  List<Object?> get props => [data];
}

final class AkunInitial extends AkunState {
  const AkunInitial() : super(const AkunData.empty());
}

final class AkunLoading extends AkunState {
  const AkunLoading(super.data);
}

final class AkunLoaded extends AkunState {
  const AkunLoaded(super.data);
}

final class AkunActionLoading extends AkunState {
  const AkunActionLoading(super.data);
}

final class AkunError extends AkunState {
  final String message;
  const AkunError({required this.message, required AkunData data})
      : super(data);

  @override
  List<Object?> get props => [message, data];
}

final class AkunLoggedOutState extends AkunState {
  const AkunLoggedOutState() : super(const AkunData.empty());
}
