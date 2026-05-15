part of 'home_bloc.dart';

sealed class HomeEvent extends Equatable {
  const HomeEvent();

  @override
  List<Object?> get props => [];
}

class HomeRequested extends HomeEvent {
  const HomeRequested();
}

class HomeRefreshed extends HomeEvent {
  const HomeRefreshed();
}
