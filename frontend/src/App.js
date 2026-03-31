import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageHostels  from './pages/admin/ManageHostels';
import ManageRooms    from './pages/admin/ManageRooms';
import ManageAllocations from './pages/admin/ManageAllocations';
import ManageFoodMenu from './pages/admin/ManageFoodMenu';
import AdminWaitlist  from './pages/admin/AdminWaitlist';
import StudentDashboard from './pages/student/StudentDashboard';
import HostelListing  from './pages/student/HostelListing';
import HostelDetail   from './pages/student/HostelDetail';
import MyAllocation   from './pages/student/MyAllocation';
import FoodMenuPage   from './pages/student/FoodMenuPage';
import RatingsPage    from './pages/student/RatingsPage';

// Layout
import Sidebar from './components/common/Sidebar';
import Chatbot from './components/common/Chatbot';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex-center" style={{ height: '100vh' }}><div className="spinner"/></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-content">{children}</div>
      </main>
      <Chatbot />
    </div>
  );
}

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3500,
          style: { fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '0.875rem' }
        }} />
        <Routes>
          <Route path="/"        element={<RootRedirect />} />
          <Route path="/login"   element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Admin routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute role="ADMIN"><AppLayout><AdminDashboard /></AppLayout></ProtectedRoute>
          } />
          <Route path="/admin/hostels" element={
            <ProtectedRoute role="ADMIN"><AppLayout><ManageHostels /></AppLayout></ProtectedRoute>
          } />
          <Route path="/admin/rooms" element={
            <ProtectedRoute role="ADMIN"><AppLayout><ManageRooms /></AppLayout></ProtectedRoute>
          } />
          <Route path="/admin/allocations" element={
            <ProtectedRoute role="ADMIN"><AppLayout><ManageAllocations /></AppLayout></ProtectedRoute>
          } />
          <Route path="/admin/food-menu" element={
            <ProtectedRoute role="ADMIN"><AppLayout><ManageFoodMenu /></AppLayout></ProtectedRoute>
          } />
          <Route path="/admin/waitlist" element={
            <ProtectedRoute role="ADMIN"><AppLayout><AdminWaitlist /></AppLayout></ProtectedRoute>
          } />

          {/* Student routes */}
          <Route path="/student/dashboard" element={
            <ProtectedRoute role="STUDENT"><AppLayout><StudentDashboard /></AppLayout></ProtectedRoute>
          } />
          <Route path="/student/hostels" element={
            <ProtectedRoute role="STUDENT"><AppLayout><HostelListing /></AppLayout></ProtectedRoute>
          } />
          <Route path="/student/hostels/:id" element={
            <ProtectedRoute role="STUDENT"><AppLayout><HostelDetail /></AppLayout></ProtectedRoute>
          } />
          <Route path="/student/my-allocation" element={
            <ProtectedRoute role="STUDENT"><AppLayout><MyAllocation /></AppLayout></ProtectedRoute>
          } />
          <Route path="/student/food-menu" element={
            <ProtectedRoute role="STUDENT"><AppLayout><FoodMenuPage /></AppLayout></ProtectedRoute>
          } />
          <Route path="/student/ratings" element={
            <ProtectedRoute role="STUDENT"><AppLayout><RatingsPage /></AppLayout></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
