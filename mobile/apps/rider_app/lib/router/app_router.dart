import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import '../providers/rider_providers.dart';
import '../features/auth/login_screen.dart';
import '../features/auth/otp_screen.dart';
import '../features/home/home_screen.dart';
import '../features/ride/location_search_screen.dart';
import '../features/ride/ride_options_screen.dart';
import '../features/ride/searching_screen.dart';
import '../features/ride/tracking_screen.dart';
import '../features/ride/payment_screen.dart';
import '../features/ride/rating_screen.dart';
import '../features/profile/profile_screen.dart';
import '../features/profile/wallet_screen.dart';
import '../features/profile/ride_history_screen.dart';
import '../features/profile/notifications_screen.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  final auth = ref.watch(riderAuthProvider);
  final ride = ref.watch(rideSessionProvider);

  return GoRouter(
    initialLocation: '/login',
    redirect: (context, state) {
      final loggedIn = auth.isAuthenticated;
      final onAuth = state.matchedLocation.startsWith('/login') ||
          state.matchedLocation.startsWith('/otp');
      if (!loggedIn && !onAuth) return '/login';
      if (loggedIn && onAuth) return '/home';

      final active = ride.activeRide;
      if (active != null) {
        if (active.status == RideStatus.searching &&
            state.matchedLocation != '/searching') {
          return '/searching';
        }
        if (active.status.isActive &&
            active.status != RideStatus.searching &&
            !state.matchedLocation.startsWith('/tracking')) {
          return '/tracking';
        }
      }
      return null;
    },
    routes: [
      GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
      GoRoute(path: '/otp', builder: (_, __) => const OtpScreen()),
      GoRoute(path: '/home', builder: (_, __) => const HomeScreen()),
      GoRoute(path: '/search-location', builder: (_, __) => const LocationSearchScreen()),
      GoRoute(path: '/ride-options', builder: (_, __) => const RideOptionsScreen()),
      GoRoute(path: '/searching', builder: (_, __) => const SearchingScreen()),
      GoRoute(path: '/tracking', builder: (_, __) => const TrackingScreen()),
      GoRoute(path: '/payment', builder: (_, __) => const PaymentScreen()),
      GoRoute(path: '/rating', builder: (_, __) => const RatingScreen()),
      GoRoute(path: '/profile', builder: (_, __) => const ProfileScreen()),
      GoRoute(path: '/wallet', builder: (_, __) => const WalletScreen()),
      GoRoute(path: '/history', builder: (_, __) => const RideHistoryScreen()),
      GoRoute(path: '/notifications', builder: (_, __) => const NotificationsScreen()),
    ],
  );
});
