import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    ClipboardList,
    Calendar,
    History,
    Zap,
    Users,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Sun,
    Moon,
    Shield,
} from 'lucide-react';
import { LoginContext } from '../../Context/LoginContext';
import { useTheme } from '../../../contexts/ThemeContext';
import './Sidebar.css';

const Sidebar = ({ onToggle }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { email, setEmail, isAdmin, userRole } = useContext(LoginContext);
    const { theme, toggleTheme, isDark } = useTheme();

    // Persist collapsed state in localStorage
    const [collapsed, setCollapsed] = useState(() => {
        const saved = localStorage.getItem('sidebar-collapsed');
        return saved === 'true';
    });
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    // Save collapsed state to localStorage and notify parent
    const handleToggleCollapse = () => {
        const newState = !collapsed;
        setCollapsed(newState);
        localStorage.setItem('sidebar-collapsed', String(newState));
        // Dispatch custom event to notify layout
        window.dispatchEvent(new CustomEvent('sidebar-toggle'));
        // Call parent callback if provided
        if (onToggle) onToggle();
    };

    const userName = localStorage.getItem('name') || 'User';
    const userDepartment = localStorage.getItem('department') || '';
    const userInitials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    const mainNavItems = [
        {
            id: 'dashboard',
            label: 'Dashboard',
            icon: LayoutDashboard,
            path: '/monthly-activity-dashboard',
            shortcut: 'D'
        },
        {
            id: 'activity',
            label: 'Activity Tracker',
            icon: ClipboardList,
            path: '/activity-tracker',
            shortcut: 'A'
        },
        {
            id: 'leave',
            label: 'Apply Leave',
            icon: Calendar,
            path: '/leave-application',
            shortcut: 'L'
        },
        {
            id: 'history',
            label: 'Leave History',
            icon: History,
            path: '/leave-history',
            shortcut: 'H'
        },
    ];

    // Add Comp-Off for everyone (but only managers can submit)
    const compOffItems = [
        {
            id: 'compoff',
            label: 'Comp-Off',
            icon: Zap,
            path: '/comp-off-application',
            shortcut: 'C'
        },
    ];

    const adminItems = isAdmin ? [
        {
            id: 'admin',
            label: 'Admin Panel',
            icon: Shield,
            path: '/admin',
            shortcut: 'P'
        },
    ] : [];

    const isActive = (path) => location.pathname === path;

    const handleNavigation = (path) => {
        navigate(path);
    };

    const handleLogout = () => {
        localStorage.clear();
        sessionStorage.clear();
        setEmail('');
        navigate('/', { state: { message: 'Logged out successfully!' } });
    };

    return (
        <>
            <motion.aside
                className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3 }}
            >
                {/* Header */}
                <div className="sidebar-header">
                    <div className="sidebar-brand">
                        <div className="brand-logo">
                            <img src="/favicon.png" alt="Logo" className="logo-img" />
                        </div>
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.div
                                    className="brand-text"
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: 'auto' }}
                                    exit={{ opacity: 0, width: 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <span className="brand-name">Activity Tracker</span>
                                    <span className="brand-org">Navgurukul</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <button
                        className="sidebar-toggle"
                        onClick={handleToggleCollapse}
                        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    </button>
                </div>

                {/* User Profile */}
                <div className="sidebar-profile">
                    <div className="profile-avatar">
                        {userInitials}
                    </div>
                    <AnimatePresence>
                        {!collapsed && (
                            <motion.div
                                className="profile-info"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <span className="profile-name">{userName}</span>
                                <span className="profile-role">
                                    {userRole === 'super_admin' ? 'Super Admin' :
                                        userRole === 'admin' ? 'Admin' :
                                            userRole === 'project_manager' ? 'Manager' : 'Employee'}
                                </span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Navigation */}
                <nav className="sidebar-nav">
                    <div className="nav-section">
                        {!collapsed && <span className="nav-section-title">Main Menu</span>}
                        <ul className="nav-list">
                            {mainNavItems.map((item) => (
                                <li key={item.id}>
                                    <button
                                        className={`nav-item ${isActive(item.path) ? 'nav-item-active' : ''}`}
                                        onClick={() => handleNavigation(item.path)}
                                        title={collapsed ? item.label : ''}
                                    >
                                        <span className="nav-icon">
                                            <item.icon size={20} />
                                        </span>
                                        <AnimatePresence>
                                            {!collapsed && (
                                                <motion.span
                                                    className="nav-label"
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    exit={{ opacity: 0 }}
                                                >
                                                    {item.label}
                                                </motion.span>
                                            )}
                                        </AnimatePresence>
                                        {!collapsed && item.shortcut && (
                                            <span className="nav-shortcut">⌘{item.shortcut}</span>
                                        )}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Comp-Off Section - visible to everyone */}
                    {compOffItems.length > 0 && (
                        <div className="nav-section">
                            {!collapsed && <span className="nav-section-title">Comp-Off</span>}
                            <ul className="nav-list">
                                {compOffItems.map((item) => (
                                    <li key={item.id}>
                                        <button
                                            className={`nav-item ${isActive(item.path) ? 'nav-item-active' : ''}`}
                                            onClick={() => handleNavigation(item.path)}
                                            title={collapsed ? item.label : ''}
                                        >
                                            <span className="nav-icon">
                                                <item.icon size={20} />
                                            </span>
                                            <AnimatePresence>
                                                {!collapsed && (
                                                    <motion.span className="nav-label">
                                                        {item.label}
                                                    </motion.span>
                                                )}
                                            </AnimatePresence>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Admin Section */}
                    {adminItems.length > 0 && (
                        <div className="nav-section">
                            {!collapsed && <span className="nav-section-title">Administration</span>}
                            <ul className="nav-list">
                                {adminItems.map((item) => (
                                    <li key={item.id}>
                                        <button
                                            className={`nav-item ${isActive(item.path) ? 'nav-item-active' : ''}`}
                                            onClick={() => handleNavigation(item.path)}
                                            title={collapsed ? item.label : ''}
                                        >
                                            <span className="nav-icon">
                                                <item.icon size={20} />
                                            </span>
                                            <AnimatePresence>
                                                {!collapsed && (
                                                    <motion.span className="nav-label">
                                                        {item.label}
                                                    </motion.span>
                                                )}
                                            </AnimatePresence>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </nav>

                {/* Footer */}
                <div className="sidebar-footer">
                    {/* Theme Toggle */}
                    <button
                        className="footer-btn theme-toggle"
                        onClick={toggleTheme}
                        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                    >
                        <span className="nav-icon">
                            {isDark ? <Sun size={20} /> : <Moon size={20} />}
                        </span>
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.span className="nav-label">
                                    {isDark ? 'Light Mode' : 'Dark Mode'}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>

                    {/* Logout */}
                    <button
                        className="footer-btn logout-btn"
                        onClick={() => setShowLogoutConfirm(true)}
                        title="Logout"
                    >
                        <span className="nav-icon">
                            <LogOut size={20} />
                        </span>
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.span className="nav-label">
                                    Logout
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                </div>

                {/* Keyboard Shortcut Hint */}
                {!collapsed && (
                    <div className="sidebar-hint">
                        Press <kbd>/</kbd> for commands
                    </div>
                )}
            </motion.aside>

            {/* Logout Confirmation Modal */}
            <AnimatePresence>
                {showLogoutConfirm && (
                    <motion.div
                        className="logout-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowLogoutConfirm(false)}
                    >
                        <motion.div
                            className="logout-modal"
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h3>Confirm Logout</h3>
                            <p>Are you sure you want to logout?</p>
                            <div className="logout-actions">
                                <button
                                    className="btn-cancel"
                                    onClick={() => setShowLogoutConfirm(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn-logout"
                                    onClick={handleLogout}
                                >
                                    Logout
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Sidebar;
