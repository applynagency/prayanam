import 'dart:async';
import 'package:connectivity_plus/connectivity_plus.dart';

class NetworkMonitor {
  NetworkMonitor() : _connectivity = Connectivity();

  final Connectivity _connectivity;
  final _controller = StreamController<bool>.broadcast();
  StreamSubscription<List<ConnectivityResult>>? _sub;

  Stream<bool> get onConnectivityChanged => _controller.stream;

  Future<bool> get isConnected async {
    final result = await _connectivity.checkConnectivity();
    return !result.contains(ConnectivityResult.none);
  }

  void start() {
    _sub = _connectivity.onConnectivityChanged.listen((results) {
      _controller.add(!results.contains(ConnectivityResult.none));
    });
  }

  void dispose() {
    _sub?.cancel();
    _controller.close();
  }
}
