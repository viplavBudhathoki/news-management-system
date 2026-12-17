import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { ToastProvider } from './context/ToastContext';

// Public Pages
import Home from './pages/Home';
import CategoryNews from './pages/CategoryNews';
import NewsDetail from './pages/NewsDetail';
import SearchNews from './pages/SearchNews';
import Gallery from './pages/Gallery';
import AboutUs from './pages/AboutUs';
import PrivacyPolicy from './pages/PrivacyPolicy';

// Admin Pages
import AdminLogin from './pages/AdminLogin';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './pages/AdminDashboard';
import AdminNews from './pages/AdminNews';
import AdminCategories from './pages/AdminCategories';
import AdminGallery from './pages/AdminGallery';
import AdminAds from './pages/AdminAds';
import AdminSettings from './pages/AdminSettings';

// Layouts & Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminLayout from './components/AdminLayout';

// Guard for protected admin routes — show Login Modal directly when not signed in
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-heading)' }}>
        Loading Admin Portal...
      </div>
    );
  }
  return user ? children : <AdminLogin />;
};

// Guard to prevent logged-in admins from accessing login view
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-heading)' }}>
        Loading Admin Portal...
      </div>
    );
  }
  return !user ? children : <Navigate to="/admin/dashboard" replace />;
};

function MainRoutes() {
  return (
    <Routes>
      {/* Public Visitor Pages */}
      <Route path="/" element={<><Navbar /><Home /><Footer /></>} />
      <Route path="/category/:slug" element={<><Navbar /><CategoryNews /><Footer /></>} />
      <Route path="/news/:id" element={<><Navbar /><NewsDetail /><Footer /></>} />
      <Route path="/search" element={<><Navbar /><SearchNews /><Footer /></>} />
      <Route path="/gallery" element={<><Navbar /><Gallery /><Footer /></>} />
      <Route path="/about" element={<><Navbar /><AboutUs /><Footer /></>} />
      <Route path="/privacy" element={<><Navbar /><PrivacyPolicy /><Footer /></>} />

      {/* Admin Auth */}
      <Route path="/login" element={<GuestRoute><AdminLogin /></GuestRoute>} />
      <Route path="/admin/login" element={<GuestRoute><AdminLogin /></GuestRoute>} />
      <Route path="/admin/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
      <Route path="/admin/reset-password" element={<GuestRoute><ResetPassword /></GuestRoute>} />

      {/* Admin Panel (Dashboard Layout Wrapper) */}
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="news" element={<AdminNews />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="gallery" element={<AdminGallery />} />
        <Route path="ads" element={<AdminAds />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Catch-all Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <SettingsProvider>
          <ToastProvider>
            <Router>
              <MainRoutes />
            </Router>
          </ToastProvider>
        </SettingsProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
