import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Header from './components/Header';
import Footer from './components/Footer';

// Public Pages
import Home from './pages/Home';
import Packages from './pages/Packages';
import PackageDetails from './pages/PackageDetails';
import Booking from './pages/Booking';
import About from './pages/About';
import Contact from './pages/Contact';
import Destinations from './pages/Destinations';
import DestinationDetail from './pages/DestinationDetail';
import BookingSuccess from './pages/BookingSuccess';
import BookingTrack from './pages/BookingTrack';

// ✅ Camping Public Pages
import Camping from './pages/Camping';
import CampingDetail from './pages/CampingDetail';

import Privacy from './pages/Privacy';
import Terms from './pages/Terms';

// Admin Pages
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminDestinations from './pages/admin/Destinations';
import AdminPackages from './pages/admin/Packages';
import AdminBookings from './pages/admin/Bookings';
import AdminMessages from './pages/admin/Messages';

// ✅ Admin Camping Pages
import AdminCamping from './pages/admin/camping/AdminCamping';
import AdminCampingLocations from './pages/admin/camping/AdminCampingLocations';
import AdminCampingSites from './pages/admin/camping/AdminCampingSites';
import AdminCampingBookings from './pages/admin/camping/AdminCampingBookings';
import AdminCampingStats from './pages/admin/camping/AdminCampingStats';

import './styles/admin.css';
import './styles/main.css';

/* Protected Route */
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

function App() {
  useEffect(() => {
    console.log('🔍 Environment Variables Check:');
    console.log('REACT_APP_RAZORPAY_KEY_ID:', process.env.REACT_APP_RAZORPAY_KEY_ID);
    console.log('All REACT_APP vars:', Object.keys(process.env).filter(key => key.startsWith('REACT_APP_')));
  }, []);

  return (
    <Router>
      <Routes>
        {/* ========== PUBLIC ROUTES ========== */}
        <Route path="/" element={<><Header /><Home /><Footer /></>} />
        <Route path="/packages" element={<><Header /><Packages /><Footer /></>} />
        <Route path="/package/:id" element={<><Header /><PackageDetails /><Footer /></>} />
        <Route path="/booking/:id" element={<><Header /><Booking /><Footer /></>} />
        <Route path="/about" element={<><Header /><About /><Footer /></>} />
        <Route path="/contact" element={<><Header /><Contact /><Footer /></>} />
        <Route path="/destinations" element={<><Header /><Destinations /><Footer /></>} />
        <Route path="/destinations/:id" element={<><Header /><DestinationDetail /><Footer /></>} />
        <Route path="/privacy" element={<><Header /><Privacy /><Footer /></>} />
        <Route path="/terms" element={<><Header /><Terms /><Footer /></>} />
        <Route path="/booking-success/:bookingId" element={<><Header /><BookingSuccess /><Footer /></>} />
        <Route path="/booking/track" element={<><Header /><BookingTrack /><Footer /></>} />
        <Route path="/booking/track/:bookingId" element={<><Header /><BookingTrack /><Footer /></>} />

        {/* ✅ CAMPING PUBLIC ROUTES */}
        <Route path="/camping" element={<><Header /><Camping /><Footer /></>} />
        <Route path="/camping/:slug" element={<><Header /><CampingDetail /><Footer /></>} />

        {/* ========== ADMIN ROUTES ========== */}
        <Route path="/admin/login" element={<AdminLogin />} />
        
        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        
        {/* Admin Destinations */}
        <Route
          path="/admin/destinations"
          element={
            <ProtectedRoute>
              <AdminDestinations />
            </ProtectedRoute>
          }
        />
        
        {/* Admin Packages */}
        <Route
          path="/admin/packages"
          element={
            <ProtectedRoute>
              <AdminPackages />
            </ProtectedRoute>
          }
        />
        
        {/* Admin Bookings */}
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute>
              <AdminBookings />
            </ProtectedRoute>
          }
        />
        
        {/* Admin Messages */}
        <Route
          path="/admin/messages"
          element={
            <ProtectedRoute>
              <AdminMessages />
            </ProtectedRoute>
          }
        />

        {/* ✅ ADMIN CAMPING ROUTES */}
        {/* Main Camping Management */}
        <Route
          path="/admin/camping"
          element={
            <ProtectedRoute>
              <AdminCamping />
            </ProtectedRoute>
          }
        />
        
        {/* Camping Stats (alias for main) */}
        <Route
          path="/admin/camping/stats"
          element={
            <ProtectedRoute>
              <AdminCampingStats />
            </ProtectedRoute>
          }
        />
        
        {/* Camping Locations */}
        <Route
          path="/admin/camping/locations"
          element={
            <ProtectedRoute>
              <AdminCampingLocations />
            </ProtectedRoute>
          }
        />
        
        {/* Edit specific location */}
        <Route
          path="/admin/camping/locations/:id"
          element={
            <ProtectedRoute>
              <AdminCampingLocations />
            </ProtectedRoute>
          }
        />
        
        {/* Camping Sites */}
        <Route
          path="/admin/camping/sites"
          element={
            <ProtectedRoute>
              <AdminCampingSites />
            </ProtectedRoute>
          }
        />
        
        {/* Edit specific site */}
        <Route
          path="/admin/camping/sites/:id"
          element={
            <ProtectedRoute>
              <AdminCampingSites />
            </ProtectedRoute>
          }
        />
        
        {/* Add new site */}
        <Route
          path="/admin/camping/sites/new"
          element={
            <ProtectedRoute>
              <AdminCampingSites />
            </ProtectedRoute>
          }
        />
        
        {/* Camping Bookings */}
        <Route
          path="/admin/camping/bookings"
          element={
            <ProtectedRoute>
              <AdminCampingBookings />
            </ProtectedRoute>
          }
        />
        
        {/* View specific booking */}
        <Route
          path="/admin/camping/bookings/:id"
          element={
            <ProtectedRoute>
              <AdminCampingBookings />
            </ProtectedRoute>
          }
        />

        {/* Fallback Route - 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;