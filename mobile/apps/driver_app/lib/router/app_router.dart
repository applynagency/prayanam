import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/driver_providers.dart';
import '../features/auth/login_screen.dart';
import '../features/auth/otp_screen.dart';
import '../features/dashboard/dashboard_screen.dart';
import '../features/ride/incoming_ride_screen.dart';
import '../features/ride/active_ride_screen.dart';
import '../features/kyc/kyc_upload_screen.dart';

final driverRouterProvider = Provider<GoRouter>((ref) {
  final auth = ref.watch(driverAuthProvider);

  return GoRouter(
    initialLocation: '/login',
    redirect: (_, state) {
      final loggedIn = auth.isAuthenticated;
      final onAuth = state.matchedLocation.startsWith('/login') ||
          state.matchedLocation.startsWith('/otp');
      if (!loggedIn && !onAuth) return '/login';
      if (loggedIn && onAuth) return '/dashboard';
      return null;
    },
    routes: [
      GoRoute(path: '/login', builder: (_, __) => const DriverLoginScreen()),
      GoRoute(path: '/otp', builder: (_, __) => const DriverOtpScreen()),
      GoRoute(path: '/dashboard', builder: (_, __) => const DashboardScreen()),
      GoRoute(path: '/incoming-ride', builder: (_, __) => const IncomingRideScreen()),
      GoRoute(path: '/active-ride', builder: (_, __) => const ActiveRideScreen()),
      GoRoute(path: '/kyc', builder: (_, __) => const KycUploadScreen()),
    ],
  );
});
