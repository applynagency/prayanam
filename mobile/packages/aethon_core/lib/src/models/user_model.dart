import '../enums/app_role.dart';

class UserModel {
  const UserModel({
    required this.id,
    required this.phone,
    this.name,
    this.email,
    this.avatar,
    required this.role,
    this.isActive = true,
  });

  final String id;
  final String phone;
  final String? name;
  final String? email;
  final String? avatar;
  final AppRole role;
  final bool isActive;

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] as String,
      phone: json['phone'] as String,
      name: json['name'] as String?,
      email: json['email'] as String?,
      avatar: json['avatar'] as String?,
      role: AppRoleX.fromApi(json['role'] as String? ?? 'RIDER'),
      isActive: json['isActive'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'phone': phone,
        'name': name,
        'email': email,
        'avatar': avatar,
        'role': role.apiValue,
        'isActive': isActive,
      };

  UserModel copyWith({
    String? name,
    String? email,
    String? avatar,
  }) =>
      UserModel(
        id: id,
        phone: phone,
        name: name ?? this.name,
        email: email ?? this.email,
        avatar: avatar ?? this.avatar,
        role: role,
        isActive: isActive,
      );
}
