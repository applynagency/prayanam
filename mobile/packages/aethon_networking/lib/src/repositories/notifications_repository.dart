import '../dio_client.dart';

class AppNotification {
  const AppNotification({
    required this.id,
    required this.title,
    required this.body,
    required this.isRead,
    this.data,
  });

  final String id;
  final String title;
  final String body;
  final bool isRead;
  final Map<String, dynamic>? data;

  factory AppNotification.fromJson(Map<String, dynamic> json) {
    return AppNotification(
      id: json['id'] as String,
      title: json['title'] as String,
      body: json['body'] as String,
      isRead: json['isRead'] as bool? ?? false,
      data: json['data'] as Map<String, dynamic>?,
    );
  }
}

class NotificationsRepository {
  NotificationsRepository(this._client);

  final DioClient _client;

  Future<List<AppNotification>> getAll() => _client.get(
        '/notifications',
        parser: (d) => (d as List)
            .map((e) => AppNotification.fromJson(Map<String, dynamic>.from(e as Map)))
            .toList(),
      );

  Future<void> markRead(String id) => _client.patch(
        '/notifications/$id/read',
        parser: (_) => null,
      );

  Future<void> markAllRead() => _client.patch(
        '/notifications/read-all',
        parser: (_) => null,
      );
}
