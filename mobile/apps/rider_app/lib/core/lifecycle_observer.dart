import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:aethon_sockets/aethon_sockets.dart';
import '../providers/rider_providers.dart';

class AppLifecycleHandler extends WidgetsBindingObserver {
  AppLifecycleHandler(this.ref);

  final WidgetRef ref;

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    final socket = ref.read(socketServiceProvider);
    switch (state) {
      case AppLifecycleState.resumed:
        socket.connect();
        break;
      case AppLifecycleState.paused:
      case AppLifecycleState.detached:
        break;
      default:
        break;
    }
  }
}
