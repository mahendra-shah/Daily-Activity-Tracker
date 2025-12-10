import React, { useContext, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    ClipboardList,
    Calendar,
    History,
    Menu,
    X,
    Sun,
    Moon,
    LogOut,
    Shield,
    Gift,
    User,
} from 'lucide-react';
import { LoginContext } from '../../Context/LoginContext';
import { useTheme } from '../../../contexts/ThemeContext';
import './MobileNav.css';

const MobileNav = ({ onMenuClick }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isAdmin, email, setEmail } = useContext(LoginContext);
    const { theme, toggleTheme } = useTheme();
    const [showMoreMenu, setShowMoreMenu] = useState(false);

    // Get display name from email
    const displayName = email ? email.split('@')[0] : 'User';

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/monthly-activity-dashboard' },
        { id: 'activity', label: 'Tracker', icon: ClipboardList, path: '/activity-tracker' },
        { id: 'leave', label: 'Leave', icon: Calendar, path: '/leave-application' },
        { id: 'history', label: 'History', icon: History, path: '/leave-history' },
        { id: 'menu', label: 'More', icon: Menu, action: 'menu' },
    ];

    const moreMenuItems = [
        { id: 'compoff', label: 'Comp Off', icon: Gift, path: '/comp-off-application' },
        ...(isAdmin ? [{ id: 'admin', label: 'Admin Panel', icon: Shield, path: '/admin' }] : []),
        { id: 'theme', label: theme === 'dark' ? 'Light Mode' : 'Dark Mode', icon: theme === 'dark' ? Sun : Moon, action: 'theme' },
        { id: 'logout', label: 'Logout', icon: LogOut, action: 'logout', danger: true },
    ];

    const isActive = (path) => location.pathname === path;

    const handleClick = (item) => {
        if (item.action === 'menu') {
            setShowMoreMenu(!showMoreMenu);
        } else {
            navigate(item.path);
        }
    };

    const handleLogout = () => {
        // Clear all stored data
        localStorage.removeItem('email');
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userName');
        setEmail('');
        navigate('/');
    };

    const handleMoreMenuClick = (item) => {
        if (item.action === 'theme') {
            toggleTheme();
        } else if (item.action === 'logout') {
            handleLogout();
        } else if (item.path) {
            navigate(item.path);
        }
        setShowMoreMenu(false);
    };

    return (
        <>
            {/* More Menu Overlay */}
            <AnimatePresence>
                {showMoreMenu && (
                    <>
                        <motion.div
                            className="mobile-menu-backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowMoreMenu(false)}
                        />
                        <motion.div
                            className="mobile-more-menu"
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        >
                            <div className="more-menu-header">
                                <div className="more-menu-user">
                                    <div className="more-menu-avatar">
                                        <User size={18} />
                                    </div>
                                    <span className="more-menu-name">{displayName}</span>
                                </div>
                                <button
                                    className="more-menu-close"
                                    onClick={() => setShowMoreMenu(false)}
                                >
                                    <X size={18} />
                                </button>
                            </div>
                            <div className="more-menu-items">
                                {moreMenuItems.map((item) => (
                                    <motion.button
                                        key={item.id}
                                        className={`more-menu-item ${item.danger ? 'danger' : ''}`}
                                        onClick={() => handleMoreMenuClick(item)}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <item.icon size={20} />
                                        <span>{item.label}</span>
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Bottom Navigation */}
            <nav className="mobile-nav">
                <div className="mobile-nav-container">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            className={`mobile-nav-item ${isActive(item.path) ? 'active' : ''} ${item.action === 'menu' && showMoreMenu ? 'menu-open' : ''}`}
                            onClick={() => handleClick(item)}
                        >
                            <motion.div
                                className="mobile-nav-icon"
                                whileTap={{ scale: 0.9 }}
                                transition={{ duration: 0.1 }}
                            >
                                {item.action === 'menu' && showMoreMenu ? (
                                    <X size={22} />
                                ) : (
                                    <item.icon size={22} />
                                )}
                            </motion.div>
                            <span className="mobile-nav-label">{item.action === 'menu' && showMoreMenu ? 'Close' : item.label}</span>
                            {isActive(item.path) && (
                                <motion.div
                                    className="mobile-nav-indicator"
                                    layoutId="mobileNavIndicator"
                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                />
                            )}
                        </button>
                    ))}
                </div>
            </nav>
        </>
    );
};

export default MobileNav;
