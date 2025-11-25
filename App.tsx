
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import AdminSidebar from './components/AdminSidebar';
import Home from './pages/Home';
import NoteDetail from './pages/NoteDetail';
import Login from './pages/Login';
import Dashboard from './pages/admin/Dashboard';
import UploadNote from './pages/admin/Upload';
import ManageNotes from './pages/admin/Manage';
import EditNote from './pages/admin/EditNote';
import ManagePolls from './pages/admin/ManagePolls';
import TopBanner from './components/TopBanner';

// Layouts
const PublicLayout = () => (
  <>
    <TopBanner />
    <Navbar />
    <main className="bg-gray-50 dark:bg-gray-900 min-h-[calc(100vh-4rem)] transition-colors">
      <Outlet />
    </main>
  </>
);

const AdminLayout = () => (
  <>
    <Navbar />
    <div className="flex min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-900 transition-colors">
      <AdminSidebar />
      <main className="flex-1 overflow-x-hidden overflow-y-auto">
        <Outlet />
      </main>
    </div>
  </>
);

// Protected Route Guard
const ProtectedRoute = () => {
  const { currentUser } = useApp();
  if (!currentUser || currentUser.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }
  return <AdminLayout />;
};

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/note/:id" element={<NoteDetail />} />
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/upload" element={<UploadNote />} />
          <Route path="/admin/manage" element={<ManageNotes />} />
          <Route path="/admin/edit/:id" element={<EditNote />} />
          <Route path="/admin/polls" element={<ManagePolls />} />
        </Route>
      </Routes>
    </Router>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
};

export default App;