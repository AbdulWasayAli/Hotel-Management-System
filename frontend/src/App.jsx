import { BrowserRouter, Routes, Route } from "react-router-dom";

import Preloader from "./components/common/Preloader";
import ProtectedRoute from "./components/common/ProtectedRoute";
import { ToastProvider } from "./components/common/Toast";
import PublicLayout from "./layouts/PublicLayout";
import AuthLayout from "./layouts/AuthLayout";
import AdminLayout from "./layouts/AdminLayout";
import ReceptionistLayout from "./layouts/ReceptionistLayout";
import HousekeepingLayout from "./layouts/HousekeepingLayout";
import MaintenanceLayout from "./layouts/MaintenanceLayout";
import GuestLayout from "./layouts/GuestLayout";

import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Rooms from "./pages/public/Rooms";
import RoomDetail from "./pages/public/RoomDetail";
import Contact from "./pages/public/Contact";
import Gallery from "./pages/public/Gallery";
import Feedback from "./pages/public/Feedback";
import Login from "./pages/public/Login";
import Signup from "./pages/public/Signup";
import NotFound from "./pages/public/NotFound";

import AdminOverview from "./pages/admin/AdminOverview";
import StaffManagement from "./pages/admin/StaffManagement";
import RoomManagement from "./pages/admin/RoomManagement";
import ReservationManagement from "./pages/admin/ReservationManagement";
import GuestManagement from "./pages/admin/GuestManagement";
import BillingManagement from "./pages/admin/BillingManagement";
import ServicesFeedback from "./pages/admin/ServicesFeedback";
import HousekeepingOverview from "./pages/admin/HousekeepingOverview";
import MaintenanceOverview from "./pages/admin/MaintenanceOverview";
import SystemSettings from "./pages/admin/SystemSettings";
import AdminReports from "./pages/admin/AdminReports";
import GalleryManagement from "./pages/admin/GalleryManagement";

import ReceptionistOverview from "./pages/receptionist/ReceptionistOverview";
import Reservations from "./pages/receptionist/Reservations";
import Guests from "./pages/receptionist/Guests";
import Billing from "./pages/receptionist/Billing";
import ReceptionistRoomsView from "./pages/receptionist/RoomsView";
import ServiceRequests from "./pages/receptionist/ServiceRequests";

import HousekeepingDashboard from "./pages/housekeeping/HousekeepingDashboard";
import Tasks from "./pages/housekeeping/Tasks";
import HousekeepingRoomsView from "./pages/housekeeping/RoomsView";

import MaintenanceDashboard from "./pages/maintenance/MaintenanceDashboard";
import Requests from "./pages/maintenance/Requests";

import GuestOverview from "./pages/guest/GuestOverview";
import BookRoom from "./pages/guest/BookRoom";
import MyProfile from "./pages/guest/MyProfile";
import MyBills from "./pages/guest/MyBills";
import GuestServices from "./pages/guest/GuestServices";

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Preloader />
        <Routes>
        {/* Public marketing site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/rooms/:id" element={<RoomDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/feedback" element={<Feedback />} />
        </Route>

        {/* Auth */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>

        {/* Admin / Manager dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["admin", "manager"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="staff" element={<StaffManagement />} />
            <Route path="rooms" element={<RoomManagement />} />
            <Route path="reservations" element={<ReservationManagement />} />
            <Route path="guests" element={<GuestManagement />} />
            <Route path="billing" element={<BillingManagement />} />
            <Route path="services" element={<ServicesFeedback />} />
            <Route path="housekeeping" element={<HousekeepingOverview />} />
            <Route path="maintenance" element={<MaintenanceOverview />} />
            <Route path="settings" element={<SystemSettings />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="gallery" element={<GalleryManagement />} />
          </Route>
        </Route>

        {/* Receptionist dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["receptionist"]} />}>
          <Route path="/receptionist" element={<ReceptionistLayout />}>
            <Route index element={<ReceptionistOverview />} />
            <Route path="reservations" element={<Reservations />} />
            <Route path="guests" element={<Guests />} />
            <Route path="billing" element={<Billing />} />
            <Route path="rooms" element={<ReceptionistRoomsView />} />
            <Route path="services" element={<ServiceRequests />} />
          </Route>
        </Route>

        {/* Housekeeping dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["housekeeping"]} />}>
          <Route path="/housekeeping" element={<HousekeepingLayout />}>
            <Route index element={<HousekeepingDashboard />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="rooms" element={<HousekeepingRoomsView />} />
          </Route>
        </Route>

        {/* Maintenance dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["maintenance"]} />}>
          <Route path="/maintenance" element={<MaintenanceLayout />}>
            <Route index element={<MaintenanceDashboard />} />
            <Route path="requests" element={<Requests />} />
          </Route>
        </Route>

        {/* Guest portal */}
        <Route element={<ProtectedRoute allowedRoles={["guest"]} />}>
          <Route path="/guest" element={<GuestLayout />}>
            <Route index element={<GuestOverview />} />
            <Route path="book" element={<BookRoom />} />
            <Route path="profile" element={<MyProfile />} />
            <Route path="bills" element={<MyBills />} />
            <Route path="services" element={<GuestServices />} />
          </Route>
        </Route>

        {/* Catch-all — any unmatched URL (public or a wrong dashboard sub-path)
            lands here, wrapped in the public shell so there's always a way back. */}
        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </ToastProvider>
  );
}
