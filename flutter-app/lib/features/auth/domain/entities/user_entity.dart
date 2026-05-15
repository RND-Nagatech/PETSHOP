import 'package:equatable/equatable.dart';

class UserEntity extends Equatable {
  final String id;
  final String email;
  final String? name;
  final String? phone;
  final String? avatar;
  final String role;
  final DateTime createdAt;
  
  const UserEntity({
    required this.id,
    required this.email,
    this.name,
    this.phone,
    this.avatar,
    required this.role,
    required this.createdAt,
  });
  
  @override
  List<Object?> get props => [
        id,
        email,
        name,
        phone,
        avatar,
        role,
        createdAt,
      ];
}
