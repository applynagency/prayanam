import 'package:aethon_core/aethon_core.dart';
import '../dio_client.dart';

class UsersRepository {
  UsersRepository(this._client);

  final DioClient _client;

  Future<UserModel> getProfile() => _client.get(
        '/users/profile',
        parser: (d) => UserModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<UserModel> updateProfile({String? name, String? email, String? avatar}) =>
      _client.patch(
        '/users/profile',
        body: {
          if (name != null) 'name': name,
          if (email != null) 'email': email,
          if (avatar != null) 'avatar': avatar,
        },
        parser: (d) => UserModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<List<SavedLocationModel>> getSavedLocations() => _client.get(
        '/users/saved-locations',
        parser: (d) => (d as List)
            .map((e) => SavedLocationModel.fromJson(Map<String, dynamic>.from(e as Map)))
            .toList(),
      );

  Future<List<RideModel>> getRideHistory() => _client.get(
        '/users/ride-history',
        parser: (d) => (d as List)
            .map((e) => RideModel.fromJson(Map<String, dynamic>.from(e as Map)))
            .toList(),
      );
}
