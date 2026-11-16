import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { AuthProvider } from './context/AuthContext';

export function App() {
  return (
    <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
      </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}