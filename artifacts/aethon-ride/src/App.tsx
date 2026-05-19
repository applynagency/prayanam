import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import NotFound from "@/pages/not-found";

import SplashPage from "@/pages/SplashPage";

import RiderLoginPage from "@/pages/rider/LoginPage";
import RiderHomePage from "@/pages/rider/HomePage";
import SelectLocationPage from "@/pages/rider/SelectLocationPage";
import RideOptionsPage from "@/pages/rider/RideOptionsPage";
import SearchingPage from "@/pages/rider/SearchingPage";
import TrackingPage from "@/pages/rider/TrackingPage";
import CompletedPage from "@/pages/rider/CompletedPage";
import WalletPage from "@/pages/rider/WalletPage";
import RideHistoryPage from "@/pages/rider/RideHistoryPage";
import ProfilePage from "@/pages/rider/ProfilePage";
import NotificationsPage from "@/pages/rider/NotificationsPage";
import SavedLocationsPage from "@/pages/rider/SavedLocationsPage";

import DriverLoginPage from "@/pages/driver/LoginPage";
import DriverDashboardPage from "@/pages/driver/DashboardPage";
import DriverRideRequestPage from "@/pages/driver/RideRequestPage";
import DriverNavigationPage from "@/pages/driver/NavigationPage";
import DriverEarningsPage from "@/pages/driver/EarningsPage";
import DriverHistoryPage from "@/pages/driver/HistoryPage";
import DriverWalletPage from "@/pages/driver/WalletPage";
import DriverRatingsPage from "@/pages/driver/RatingsPage";
import DriverProfilePage from "@/pages/driver/ProfilePage";

import AdminDashboardPage from "@/pages/admin/DashboardPage";
import AdminRidersPage from "@/pages/admin/RidersPage";
import AdminDriversPage from "@/pages/admin/DriversPage";
import AdminActiveRidesPage from "@/pages/admin/ActiveRidesPage";
import AdminPaymentsPage from "@/pages/admin/PaymentsPage";
import AdminAnalyticsPage from "@/pages/admin/AnalyticsPage";
import AdminComplaintsPage from "@/pages/admin/ComplaintsPage";
import AdminCouponsPage from "@/pages/admin/CouponsPage";
import AdminNotificationsPage from "@/pages/admin/NotificationsPage";
import AdminSettingsPage from "@/pages/admin/SettingsPage";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={SplashPage} />

      <Route path="/rider/login" component={RiderLoginPage} />
      <Route path="/rider/home" component={RiderHomePage} />
      <Route path="/rider/select-location" component={SelectLocationPage} />
      <Route path="/rider/ride-options" component={RideOptionsPage} />
      <Route path="/rider/searching" component={SearchingPage} />
      <Route path="/rider/tracking" component={TrackingPage} />
      <Route path="/rider/completed" component={CompletedPage} />
      <Route path="/rider/wallet" component={WalletPage} />
      <Route path="/rider/history" component={RideHistoryPage} />
      <Route path="/rider/profile" component={ProfilePage} />
      <Route path="/rider/notifications" component={NotificationsPage} />
      <Route path="/rider/saved-locations" component={SavedLocationsPage} />

      <Route path="/driver/login" component={DriverLoginPage} />
      <Route path="/driver/dashboard" component={DriverDashboardPage} />
      <Route path="/driver/ride-request" component={DriverRideRequestPage} />
      <Route path="/driver/navigation" component={DriverNavigationPage} />
      <Route path="/driver/earnings" component={DriverEarningsPage} />
      <Route path="/driver/history" component={DriverHistoryPage} />
      <Route path="/driver/wallet" component={DriverWalletPage} />
      <Route path="/driver/ratings" component={DriverRatingsPage} />
      <Route path="/driver/profile" component={DriverProfilePage} />

      <Route path="/admin" component={AdminDashboardPage} />
      <Route path="/admin/riders" component={AdminRidersPage} />
      <Route path="/admin/drivers" component={AdminDriversPage} />
      <Route path="/admin/active-rides" component={AdminActiveRidesPage} />
      <Route path="/admin/payments" component={AdminPaymentsPage} />
      <Route path="/admin/analytics" component={AdminAnalyticsPage} />
      <Route path="/admin/complaints" component={AdminComplaintsPage} />
      <Route path="/admin/coupons" component={AdminCouponsPage} />
      <Route path="/admin/notifications" component={AdminNotificationsPage} />
      <Route path="/admin/settings" component={AdminSettingsPage} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
