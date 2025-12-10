import React from 'react';
import { motion } from 'framer-motion';
import './LoadingSpinnerNew.css';

const LoadingSpinnerNew = ({ size = 'md', fullScreen = false, message = '' }) => {
    const sizes = {
        sm: 24,
        md: 40,
        lg: 64,
        xl: 80
    };

    const spinnerSize = sizes[size] || sizes.md;

    const spinner = (
        <div className="spinner-container">
            <motion.div
                className="spinner-ring"
                style={{ width: spinnerSize, height: spinnerSize }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
            {message && (
                <motion.p
                    className="spinner-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    {message}
                </motion.p>
            )}
        </div>
    );

    if (fullScreen) {
        return (
            <motion.div
                className="loading-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                {spinner}
            </motion.div>
        );
    }

    return spinner;
};

export default LoadingSpinnerNew;
