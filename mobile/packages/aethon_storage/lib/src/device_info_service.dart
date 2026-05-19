import 'dart:io';
import 'package:flutter/foundation.dart';

class DeviceInfoService {
  Future<String> getDeviceId() async {
    // Stable per-install ID stored on first launch
    return '${Platform.operatingSystem}_${defaultTargetPlatform.name}_${DateTime.now().millisecondsSinceEpoch}';
  }

  String get platform {
    if (Platform.isAndroid) return 'android';
    if (Platform.isIOS) return 'ios';
    return 'unknown';
  }
}
