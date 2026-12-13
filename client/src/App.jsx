import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AdminRoute, ProtectedRoute } from './components/layout/ProtectedRoute';
import { FloatingAIAssistant } from './components/ai/FloatingAIAssistant';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AdminPage } from './pages/AdminPage';
import { HomePage } from './pages/HomePage';
import { ItineraryPage } from './pages/ItineraryPage';
import { LoginRegisterPage } from './pages/LoginRegisterPage';
import { MyTripsPage } from './pages/MyTripsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ResultsPage } from './pages/ResultsPage';
import { SharedTripPage } from './pages/SharedTripPage';
import { ComingSoonPage } from './pages/ComingSoonPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-sand-50 text-ink-900 transition-colors dark:bg-obsidian-950 dark:text-sand-100">
            <Navbar />
            <main id="main-content" className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/itinerary" element={<ItineraryPage />} />
                <Route path="/trips/shared/:shareToken" element={<SharedTripPage />} />
                <Route
                  path="/my-trips"
                  element={
                    <ProtectedRoute>
                      <MyTripsPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/login" element={<LoginRegisterPage defaultMode="login" />} />
                <Route path="/register" element={<LoginRegisterPage defaultMode="register" />} />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminPage />
                    </AdminRoute>
                  }
                />
                <Route
                  path="*"
                  element={
                    <ComingSoonPage
                      title="Page Not Found"
                      phaseHint="The page you requested could not be found."
                    />
                  }
                />
              </Routes>
            </main>
            <Footer />
            <FloatingAIAssistant />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
