import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext.jsx";

// LAYOUT
import Layout from "./components/Layout.jsx";

// PUBLIC PAGES
import LandingPage from "./pages/LandingPage.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";

// DONOR PAGES
import Dashboard from "./pages/Dashboard.jsx";
import Donate from "./pages/Donate.jsx";
import Feedback from "./pages/Feedback.jsx";
import MapPage from "./pages/MapPage.jsx";
import MyDonations from "./pages/MyDonations.jsx";
import ProfileSetup from "./pages/ProfileSetup.jsx";

// NGO PAGES
import NgoDashboard from "./components/NgoDashboard.jsx";
import NgoFoodDiscovery from "./components/NgoFoodDiscovery.jsx";
import NgoNotificationsPage from "./components/NgoNotificationsPage.jsx";
import NgoRequests from "./components/NgoRequests.jsx";
import RequestDetails from "./components/NgoRequestDetails.jsx";
import NgoProfile from "./pages/NgoProfile";

// ADMIN COMPONENTS
import AdminDashboard from "./components/AdminDashboard.jsx";
import AdminCrudTable from "./components/AdminCrudTale.jsx";
import AdminLocationManagement from "./components/AdminLocationManagement.jsx";

// =====================================================
// PROTECTED ROUTE
// =====================================================

function Protected({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="p-10 text-gray-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return children;
}

// =====================================================
// ROLE REDIRECT (used after login)
// =====================================================

function RoleRedirect() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "receiver") return <Navigate to="/ngo/dashboard" replace />;
  if (user.role === "admin") return <Navigate to="/admin/dashboard" replace />;

  return <Navigate to="/dashboard" replace />;
  
}
// Add this helper at the top of App.jsx
function RoleRoute({ role, children }) {
  const { user } = useAuth();
  if (user?.role !== role) return <Navigate to="/home" replace />;
  return children;
}

// =====================================================
// APP
// =====================================================

const App = () => {
  return (
    <Routes>

      {/* ── LANDING PAGE (root) ── */}
      <Route path="/" element={<LandingPage />} />

      {/* ── PUBLIC ── */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* ── POST-LOGIN REDIRECT ── */}
      <Route path="/home" element={<Protected><RoleRedirect /></Protected>} />

      {/* ── PROTECTED LAYOUT ── */}
      <Route
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        {/* DONOR — only donors can access these */}
<Route path="dashboard"    element={<RoleRoute role="donor"><Dashboard /></RoleRoute>} />
<Route path="donate"       element={<RoleRoute role="donor"><Donate /></RoleRoute>} />
<Route path="my-donations" element={<RoleRoute role="donor"><MyDonations /></RoleRoute>} />
<Route path="feedback"     element={<RoleRoute role="donor"><Feedback /></RoleRoute>} />
<Route path="map"          element={<RoleRoute role="donor"><MapPage /></RoleRoute>} />
<Route path="profile-setup" element={<RoleRoute role="donor"><ProfileSetup /></RoleRoute>} />

{/* NGO — only receivers can access these */}
<Route path="ngo/dashboard" element={<RoleRoute role="receiver"><NgoDashboard /></RoleRoute>} />
<Route path="food"          element={<RoleRoute role="receiver"><NgoFoodDiscovery /></RoleRoute>} />
<Route path="ngo/requests"  element={<RoleRoute role="receiver"><NgoRequests /></RoleRoute>} />
<Route path="notifications" element={<RoleRoute role="receiver"><NgoNotificationsPage /></RoleRoute>} />
<Route path="requests/:id"  element={<RoleRoute role="receiver"><RequestDetails /></RoleRoute>} />
<Route path="ngo/profile"   element={<RoleRoute role="receiver"><NgoProfile /></RoleRoute>} />

{/* ADMIN — only admins can access these */}
<Route path="admin/dashboard"           element={<RoleRoute role="admin"><AdminDashboard /></RoleRoute>} />
<Route path="admin/donors"              element={<RoleRoute role="admin"><AdminCrudTable /></RoleRoute>} />
<Route path="admin/ngos"                element={<RoleRoute role="admin"><AdminCrudTable /></RoleRoute>} />
<Route path="admin/donations"           element={<RoleRoute role="admin"><AdminCrudTable /></RoleRoute>} />
<Route path="admin/deliveries"          element={<RoleRoute role="admin"><AdminCrudTable /></RoleRoute>} />
<Route path="admin/location-management" element={<RoleRoute role="admin"><AdminLocationManagement /></RoleRoute>} />
      </Route>

      {/* ── FALLBACK ── */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
};

export default App;