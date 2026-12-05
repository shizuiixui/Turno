import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';

function PublicOnlyRoute({ children }) {
  const { isAuthenticated , user } = useAuth();

  if(isAuthenticated) {
    return (
      <Navigate
      to={user?.apartmentId? '/dashboard': '/onboarding'}
      replace
      />
    )
  }
  return children;
}

function ProtectedRoute({ children, requireApartment = false, redirectIfHasApartment = false }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) 
    return <Navigate to="/" replace />;

  if(requireApartment && !user?.apartmentId) {
    return <Navigate to='/onboarding' replace />;
  }

  if(redirectIfHasApartment && user?.apartmentId) {
    return <Navigate to='/dashboard' replace />;
  }

  return children;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={
            <PublicOnlyRoute>
            <LandingPage/>
            </PublicOnlyRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute redirectIfHasApartment>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requireApartment>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path = '*' element={<Navigate to ='/' replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}