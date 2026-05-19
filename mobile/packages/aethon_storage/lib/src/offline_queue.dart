import 'dart:convert';
import 'package:hive_flutter/hive_flutter.dart';

class OfflineQueueItem {
  OfflineQueueItem({
    required this.id,
    required this.method,
    required this.path,
    required this.body,
    required this.createdAt,
  });

  final String id;
  final String method;
  final String path;
  final Map<String, dynamic>? body;
  final DateTime createdAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'method': method,
        'path': path,
        'body': body,
        'createdAt': createdAt.toIso8601String(),
      };

  factory OfflineQueueItem.fromJson(Map<String, dynamic> json) {
    return OfflineQueueItem(
      id: json['id'] as String,
      method: json['method'] as String,
      path: json['path'] as String,
      body: json['body'] as Map<String, dynamic>?,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }
}

class OfflineQueue {
  static const _boxName = 'offline_queue';

  static Future<void> init() async {
    if (!Hive.isBoxOpen(_boxName)) {
      await Hive.openBox<String>(_boxName);
    }
  }

  Box<String> get _box => Hive.box<String>(_boxName);

  Future<void> enqueue(OfflineQueueItem item) async {
    await _box.put(item.id, jsonEncode(item.toJson()));
  }

  List<OfflineQueueItem> getAll() {
    return _box.values
        .map((v) => OfflineQueueItem.fromJson(jsonDecode(v) as Map<String, dynamic>))
        .toList()
      ..sort((a, b) => a.createdAt.compareTo(b.createdAt));
  }

  Future<void> remove(String id) => _box.delete(id);

  Future<void> clear() => _box.clear();
}
