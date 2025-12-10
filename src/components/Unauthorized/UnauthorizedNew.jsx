import React from 'react';
import { motion } from 'framer-motion';
import { ShieldX, ArrowLeft, Home, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GlassCard, Button } from '../common';
import './UnauthorizedNew.css';

const UnauthorizedNew = () => {
    const navigate = useNavigate();

    return (
        <div className="unauthorized-container">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="unauthorized-content"
            >
                <GlassCard className="unauthorized-card">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                        className="unauthorized-icon"
                    >
                        <ShieldX size={64} />
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        Access Denied
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        You don't have permission to access this page.
                        Please contact your administrator if you believe this is an error.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="unauthorized-actions"
                    >
                        <Button
                            variant="ghost"
                            onClick={() => navigate(-1)}
                        >
                            <ArrowLeft size={18} />
                            Go Back
                        </Button>

                        <Button
                            variant="primary"
                            onClick={() => navigate('/activity-tracker')}
                        >
                            <Home size={18} />
                            Go Home
                        </Button>
                    </motion.div>
                </GlassCard>
            </motion.div>

            {/* Background decoration */}
            <div className="unauthorized-bg">
                <div className="bg-shape shape-1" />
                <div className="bg-shape shape-2" />
                <div className="bg-shape shape-3" />
            </div>
        </div>
    );
};

export default UnauthorizedNew;
