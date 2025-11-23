import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { authAPI, getToken, getUser } from "./utils/api";
import { SignUp } from "./components/SignUp";
import { Login } from "./components/Login";
import { Home } from "./components/Home";
import { Sensors } from "./components/Sensors";
import { Dashboard } from "./components/Dashboard";
import { ImageGallery } from "./components/ImageGallery";
import { ErrorBoundary } from "./components/ErrorBoundary";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing token
    const token = getToken();
    const savedUser = getUser();

    if (token && savedUser) {
      // Verify token is still valid
      authAPI
        .verify()
        .then(() => {
          setUser(savedUser);
          setLoading(false);
        })
        .catch(() => {
          setUser(null);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <ErrorBoundary>
        <Routes>
          <Route
            path="/"
            element={user ? <Navigate to="/home" /> : <Navigate to="/login" />}
          />
          <Route
            path="/signup"
            element={
              !user ? (
                <SignUp onSignup={() => setUser(getUser())} />
              ) : (
                <Navigate to="/home" />
              )
            }
          />
          <Route
            path="/login"
            element={
              !user ? (
                <Login onLogin={() => setUser(getUser())} />
              ) : (
                <Navigate to="/home" />
              )
            }
          />
          <Route
            path="/home"
            element={
              user ? (
                <ErrorBoundary>
                  <Home user={user} onLogout={() => setUser(null)} />
                </ErrorBoundary>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/sensors"
            element={
              user ? (
                <ErrorBoundary>
                  <Sensors user={user} onLogout={() => setUser(null)} />
                </ErrorBoundary>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              user ? (
                <ErrorBoundary>
                  <Dashboard user={user} onLogout={() => setUser(null)} />
                </ErrorBoundary>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/images"
            element={
              user ? (
                <ErrorBoundary>
                  <ImageGallery user={user} onLogout={() => setUser(null)} />
                </ErrorBoundary>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </ErrorBoundary>
    </Router>
  );
}
