import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import TestInterface from './pages/student/TestInterface';
import Results from './pages/student/Results';
import Certificates from './pages/student/Certificates';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentManagement from './pages/admin/StudentManagement';
import ScoreAnalytics from './pages/admin/ScoreAnalytics';
import DomainManagement from './pages/admin/DomainManagement';

// Components
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <AuthProvider>
                <div className="App">
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        {/* Student Routes */}
                        <Route
                            path="/student/dashboard"
                            element={
                                <ProtectedRoute studentOnly>
                                    <StudentDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/student/domains"
                            element={
                                <ProtectedRoute studentOnly>
                                    <StudentDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/student/test/:domainId"
                            element={
                                <ProtectedRoute studentOnly>
                                    <TestInterface />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/student/results"
                            element={
                                <ProtectedRoute studentOnly>
                                    <Results />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/student/certificates"
                            element={
                                <ProtectedRoute studentOnly>
                                    <Certificates />
                                </ProtectedRoute>
                            }
                        />

                        {/* Admin Routes */}
                        <Route
                            path="/admin/dashboard"
                            element={
                                <ProtectedRoute adminOnly>
                                    <AdminDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/students"
                            element={
                                <ProtectedRoute adminOnly>
                                    <StudentManagement />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/analytics"
                            element={
                                <ProtectedRoute adminOnly>
                                    <ScoreAnalytics />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/domains"
                            element={
                                <ProtectedRoute adminOnly>
                                    <DomainManagement />
                                </ProtectedRoute>
                            }
                        />

                        {/* Default Route */}
                        <Route path="/" element={<Navigate to="/login" replace />} />
                        <Route path="*" element={<Navigate to="/login" replace />} />
                    </Routes>

                    <ToastContainer
                        position="top-right"
                        autoClose={3000}
                        hideProgressBar={false}
                        newestOnTop
                        closeOnClick
                        rtl={false}
                        pauseOnFocusLoss
                        draggable
                        pauseOnHover
                    />
                </div>
            </AuthProvider>
        </Router>
    );
}

export default App;
