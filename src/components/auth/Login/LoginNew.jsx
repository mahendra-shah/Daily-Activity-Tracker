import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { jwtDecode } from 'jwt-decode';
import { Loader2, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { LoginContext } from '../../Context/LoginContext';
import { usePseudoIsland } from '../../PseudoIsland/PseudoIsland';
import './LoginNew.css';

const LoginNew = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { email, setEmail, updateUserRole } = useContext(LoginContext);
    const { show: showIsland } = usePseudoIsland();

    const [loading, setLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    useEffect(() => {
        setMounted(true);
    }, []);

    // Show message from navigation state
    useEffect(() => {
        if (location.state?.message) {
            showIsland(location.state.message, 'success', { icon: CheckCircle2 });
            // Clear the state
            window.history.replaceState({}, document.title);
        }
    }, [location.state, showIsland]);

    // Redirect if already logged in
    useEffect(() => {
        if (localStorage.getItem('email')) {
            navigate('/activity-tracker');
        }
    }, [navigate]);

    // Initialize Google Sign-In
    useEffect(() => {
        const initGoogleSignIn = () => {
            if (window.google?.accounts?.id) {
                window.google.accounts.id.initialize({
                    client_id: GOOGLE_CLIENT_ID,
                    callback: handleGoogleCallback,
                });

                window.google.accounts.id.renderButton(
                    document.getElementById('google-signin-btn'),
                    {
                        theme: 'outline',
                        size: 'large',
                        width: 280,
                        text: 'signin_with',
                        shape: 'rectangular',
                        logo_alignment: 'left',
                    }
                );
            }
        };

        // Small delay to ensure Google script is loaded
        const timer = setTimeout(initGoogleSignIn, 100);
        return () => clearTimeout(timer);
    }, [GOOGLE_CLIENT_ID]);

    const handleGoogleCallback = async (response) => {
        setLoading(true);

        try {
            const jwtToken = response.credential;
            const decoded = jwtDecode(jwtToken);
            const userEmail = decoded?.email;
            const userName = decoded?.name;

            localStorage.setItem('jwtToken', jwtToken);

            // Validate email format (Navgurukul emails don't have numbers in username)
            const username = userEmail.split('@')[0];
            const hasNumbers = /\d/.test(username);

            if (hasNumbers) {
                showIsland('Please use your Navgurukul email ID', 'error', { icon: AlertCircle });
                setLoading(false);
                return;
            }

            // Fetch access control
            const res = await fetch(`${API_BASE_URL}/accessControl`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${jwtToken}`,
                },
            });

            const data = await res.json();

            if (data.message?.toLowerCase().includes('email not present in pnc')) {
                showIsland('Access denied: User not found in system', 'error', { icon: AlertCircle });
                setLoading(false);
                return;
            }

            const rawRole = data?.items?.[0]?.role || 'user';

            // Fetch department info
            const deptRes = await fetch(
                `${API_BASE_URL}/employeeSheetRecords?sheet=pncdata`
            );
            const deptData = await deptRes.json();

            const userRecord = deptData?.data?.find(
                (entry) => entry['Team ID']?.toLowerCase() === userEmail.toLowerCase()
            );
            const department = userRecord?.Department || 'Not Available';

            // Store user info
            localStorage.setItem('email', userEmail);
            localStorage.setItem('name', userName);
            localStorage.setItem('role', rawRole);
            localStorage.setItem('department', department);

            setEmail(userEmail);
            updateUserRole(rawRole);

            showIsland('Welcome back! 🎉', 'success', { icon: CheckCircle2 });

            setTimeout(() => {
                navigate('/activity-tracker');
            }, 500);

        } catch (error) {
            console.error('Login error:', error);
            showIsland('Login failed. Please try again.', 'error', { icon: AlertCircle });
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            {/* Animated Background */}
            <div className="login-bg">
                <div className="login-bg-gradient" />
                <div className="login-bg-grid" />
                <motion.div
                    className="login-bg-orb login-bg-orb-1"
                    animate={{
                        x: [0, 100, 0],
                        y: [0, -50, 0],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                />
                <motion.div
                    className="login-bg-orb login-bg-orb-2"
                    animate={{
                        x: [0, -80, 0],
                        y: [0, 80, 0],
                    }}
                    transition={{
                        duration: 25,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                />
            </div>

            {/* Login Card */}
            <AnimatePresence>
                {mounted && (
                    <motion.div
                        className="login-container"
                        initial={{ opacity: 0, y: 20, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                    >
                        <div className="login-card glass">
                            {/* Logo */}
                            <motion.div
                                className="login-logo"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                            >
                                <img src="/favicon.png" alt="Logo" />
                            </motion.div>

                            {/* Title */}
                            <motion.div
                                className="login-header"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                <h1>Welcome Back</h1>
                                <p>Track your daily activities and manage leaves</p>
                            </motion.div>

                            {/* Features */}
                            <motion.div
                                className="login-features"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.4 }}
                            >
                                <div className="feature-item">
                                    <Sparkles size={16} />
                                    <span>Log daily work activities</span>
                                </div>
                                <div className="feature-item">
                                    <Sparkles size={16} />
                                    <span>Apply for leaves easily</span>
                                </div>
                                <div className="feature-item">
                                    <Sparkles size={16} />
                                    <span>Track your productivity</span>
                                </div>
                            </motion.div>

                            {/* Google Sign In */}
                            <motion.div
                                className="login-actions"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                            >
                                {loading ? (
                                    <div className="login-loading">
                                        <Loader2 className="spinner" size={24} />
                                        <span>Signing you in...</span>
                                    </div>
                                ) : (
                                    <div id="google-signin-btn" className="google-btn-wrapper" />
                                )}
                            </motion.div>

                            {/* Footer */}
                            <motion.p
                                className="login-footer"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.6 }}
                            >
                                Use your <strong>Navgurukul</strong> email to sign in
                            </motion.p>
                        </div>

                        {/* Powered By */}
                        <motion.div
                            className="login-powered"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7 }}
                        >
                            <span>Powered by</span>
                            <strong>Navgurukul</strong>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LoginNew;
