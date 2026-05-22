import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoutes';
import Spinner from './components/Spinner';
import { ToastProvider } from './context/ToastContext';
import { useAuth } from './hooks/useAuth';
import Login          from './pages/Login';
import Register       from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword  from './pages/ResetPassword';
import Dashboard      from './pages/Dashboard';
import Employees      from './pages/Employees';
import Departments    from './pages/Departments';
import Deductions     from './pages/Deductions';
import Salary         from './pages/Salary';
import Reports        from './pages/Report';

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6 sm:py-8 w-full flex-1">{children}</main>
      <Footer />
    </div>
  )
}

export default function App() {
  const { isLoggedIn, loading } = useAuth()

  if (loading) return <div className="min-h-screen bg-slate-100 flex items-center justify-center"><Spinner /></div>

  return (
    <ToastProvider>
      <Routes>
        <Route path="/login"           element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/register"        element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Register />} />
        <Route path="/forgot-password" element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <ForgotPassword />} />
        <Route path="/reset-password/:token" element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <ResetPassword />} />
        <Route path="/" element={<Navigate to={isLoggedIn ? '/dashboard' : '/login'} replace />} />
        <Route path="/dashboard"   element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
        <Route path="/employees"   element={<ProtectedRoute><Layout><Employees /></Layout></ProtectedRoute>} />
        <Route path="/departments" element={<ProtectedRoute><Layout><Departments /></Layout></ProtectedRoute>} />
        <Route path="/deductions"  element={<ProtectedRoute><Layout><Deductions /></Layout></ProtectedRoute>} />
        <Route path="/salary"      element={<ProtectedRoute><Layout><Salary /></Layout></ProtectedRoute>} />
        <Route path="/reports"     element={<ProtectedRoute><Layout><Reports /></Layout></ProtectedRoute>} />
        <Route path="*"            element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  )
}
