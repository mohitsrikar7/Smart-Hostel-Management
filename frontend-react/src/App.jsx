import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import AppShell from '@/components/layout/AppShell';

// Code-split pages
const LandingPage    = lazy(() => import('@/pages/LandingPage'));
const LoginPage      = lazy(() => import('@/pages/LoginPage'));
const OverviewPage   = lazy(() => import('@/pages/dashboard/OverviewPage'));
const StudentsPage   = lazy(() => import('@/pages/dashboard/StudentsPage'));
const RoomsPage      = lazy(() => import('@/pages/dashboard/RoomsPage'));
const ComplaintsPage = lazy(() => import('@/pages/dashboard/ComplaintsPage'));
const FeesPage       = lazy(() => import('@/pages/dashboard/FeesPage'));
const MessPage       = lazy(() => import('@/pages/dashboard/MessPage'));
const WardensPage    = lazy(() => import('@/pages/dashboard/WardensPage'));
const ReportsPage    = lazy(() => import('@/pages/dashboard/ReportsPage'));
const StudentPortal  = lazy(() => import('@/pages/StudentPortal'));

const PageLoader = () => (
  <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', flexDirection:'column', gap:'1rem', background:'#030712' }}>
    <div className="spinner" style={{ width:32, height:32, borderWidth:3 }} />
    <p style={{ color:'var(--text-muted)', fontSize:'0.875rem' }}>Loading…</p>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public routes */}
                <Route path="/"      element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />

                {/* Protected admin dashboard — all under /dashboard/* */}
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <AppShell />
                  </ProtectedRoute>
                }>
                  <Route index element={<OverviewPage />} />
                  <Route path="students"   element={<StudentsPage />} />
                  <Route path="rooms"      element={<RoomsPage />} />
                  <Route path="complaints" element={<ComplaintsPage />} />
                  <Route path="fees"       element={<FeesPage />} />
                  <Route path="mess"       element={<MessPage />} />
                  <Route path="wardens"    element={<WardensPage />} />
                  <Route path="reports"    element={<ReportsPage />} />
                </Route>

                {/* Protected student portal */}
                <Route path="/student" element={
                  <ProtectedRoute>
                    <StudentPortal />
                  </ProtectedRoute>
                } />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
