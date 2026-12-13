import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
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
                <Route
                  path="/results"
                  element={
                    <ComingSoonPage
                      title="Results Page (Bus, Train, Flight & Stays)"
                      phaseHint="Ready to build in Phase 2 once you approve the Home page layout."
                    />
                  }
                />
                <Route
                  path="/itinerary"
                  element={
                    <ComingSoonPage
                      title="Itinerary Builder & OpenStreetMap"
                      phaseHint="Scheduled for Phase 3 after Results & Search are wired."
                    />
                  }
                />
                <Route
                  path="/my-trips"
                  element={
                    <ComingSoonPage
                      title="My Trips & Group Expense Split"
                      phaseHint="Scheduled for Phase 4 alongside saved trips and Razorpay test mode."
                    />
                  }
                />
                <Route
                  path="/login"
                  element={
                    <ComingSoonPage
                      title="Login & Registration"
                      phaseHint="Backend auth API is ready; UI page will be added once Home page is approved."
                    />
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ComingSoonPage
                      title="Traveler Profile & Wishlist"
                      phaseHint="Scheduled for Phase 4."
                    />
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
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
