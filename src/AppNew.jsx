import React, { useContext, useEffect, useState } from "react";
import { Route, Routes, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

// Styles
import "./styles/globals.css";

// Context
import { LoginContext } from "./components/Context/LoginContext";
import { ThemeProvider } from "./contexts/ThemeContext";

// Pseudo Island - Our custom notification system
import { PseudoIslandProvider } from "./components/PseudoIsland/PseudoIsland";

// Layout Components
import Sidebar from "./components/layout/Sidebar/Sidebar";
import MobileNav from "./components/layout/MobileNav/MobileNav";
import CommandPalette from "./components/common/CommandPalette/CommandPalette";

// Auth
import LoginNew from "./components/auth/Login/LoginNew";

// Pages - New Redesigned Components
import FormNew from "./components/Form/FormNew";
import LeavesNew from "./components/Leaves/LeavesNew";
import MonthlyDashboardNew from "./components/MonthlyDashboard/MonthlyDashboardNew";
import LeaveHistoryNew from "./components/LeaveHistory/LeaveHistoryNew";

// Pages - Legacy (to be redesigned)
import CompOffNew from "./components/CompOff/CompOffNew";
import AdminDashboardNew from "./components/Admin/AdminDashboardNew";
import RoleUpdateForm from "./components/Navbar/RoleUpdateForm";
import ProjectManagement from "./components/Admin/ProjectManagement";
import UnauthorizedNew from "./components/Unauthorized/UnauthorizedNew";

// Utils
import { handleBeforeUnload } from "./utils/beforeUnloadHandler";

// Page wrapper with animations - only animates content, not layout
const PageWrapper = ({ children }) => {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            style={{ height: '100%' }}
        >
            {children}
        </motion.div>
    );
};

// Layout wrapper for authenticated pages - Sidebar stays static
const AuthenticatedLayout = ({ children }) => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Get sidebar collapsed state for layout adjustment
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        return localStorage.getItem('sidebar-collapsed') === 'true';
    });

    // Listen for sidebar state changes
    useEffect(() => {
        const handleStorageChange = () => {
            setSidebarCollapsed(localStorage.getItem('sidebar-collapsed') === 'true');
        };

        // Custom event listener for sidebar toggle
        window.addEventListener('sidebar-toggle', handleStorageChange);
        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('sidebar-toggle', handleStorageChange);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    return (
        <div className={`app-layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <Sidebar onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
            <main className="main-content">
                <AnimatePresence mode="wait">
                    {children}
                </AnimatePresence>
            </main>
            <MobileNav onMenuClick={() => setMobileMenuOpen(true)} />
            <CommandPalette />
        </div>
    );
};

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
    const { email, isAdmin, loading } = useContext(LoginContext);
    const storedEmail = localStorage.getItem("email");

    if (!storedEmail && !email) {
        return <Navigate to="/" replace />;
    }

    if (requireAdmin) {
        if (loading) {
            return (
                <div className="loading-screen">
                    <div className="loading-spinner" />
                    <p>Loading...</p>
                </div>
            );
        }
        if (!isAdmin) {
            return <Navigate to="/unauthorized" replace />;
        }
    }

    return <AuthenticatedLayout>{children}</AuthenticatedLayout>;
};

function App() {
    const { email, isAdmin, loading } = useContext(LoginContext);
    const location = useLocation();
    const isLoginPage = location.pathname === "/";

    // beforeunload handler
    useEffect(() => {
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, []);

    return (
        <ThemeProvider>
            <PseudoIslandProvider>
                <Routes location={location} key={location.pathname}>
                    {/* Public Route: Login */}
                    <Route
                        path="/"
                        element={
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                style={{ height: '100%' }}
                            >
                                <LoginNew />
                            </motion.div>
                        }
                    />

                    {/* Protected Routes */}
                    <Route
                        path="/activity-tracker"
                        element={
                            <ProtectedRoute>
                                <PageWrapper>
                                    <FormNew />
                                </PageWrapper>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/comp-off-application"
                        element={
                            <ProtectedRoute>
                                <PageWrapper>
                                    <CompOffNew />
                                </PageWrapper>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/leave-application"
                        element={
                            <ProtectedRoute>
                                <PageWrapper>
                                    <LeavesNew />
                                </PageWrapper>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/leaves"
                        element={
                            <ProtectedRoute>
                                <PageWrapper>
                                    <LeavesNew />
                                </PageWrapper>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/monthly-activity-dashboard"
                        element={
                            <ProtectedRoute>
                                <PageWrapper>
                                    <MonthlyDashboardNew />
                                </PageWrapper>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/leave-history"
                        element={
                            <ProtectedRoute>
                                <PageWrapper>
                                    <LeaveHistoryNew />
                                </PageWrapper>
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Routes */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute requireAdmin>
                                <PageWrapper>
                                    <AdminDashboardNew />
                                </PageWrapper>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/role-update"
                        element={
                            <ProtectedRoute requireAdmin>
                                <PageWrapper>
                                    <RoleUpdateForm />
                                </PageWrapper>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/project-management"
                        element={
                            <ProtectedRoute requireAdmin>
                                <PageWrapper>
                                    <ProjectManagement />
                                </PageWrapper>
                            </ProtectedRoute>
                        }
                    />

                    {/* Public: Unauthorized */}
                    <Route
                        path="/unauthorized"
                        element={
                            <PageWrapper>
                                <UnauthorizedNew />
                            </PageWrapper>
                        }
                    />

                    {/* Catch-all redirect */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </PseudoIslandProvider>
        </ThemeProvider>
    );
}

export default App;
