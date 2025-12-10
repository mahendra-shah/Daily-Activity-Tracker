import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const getInitialTheme = () => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) return savedTheme;

        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    };

    const [theme, setTheme] = useState(getInitialTheme);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const overlayRef = useRef(null);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);

        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', theme === 'dark' ? '#0a0f1a' : '#F8FAFC');
        }
    }, [theme]);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = (e) => {
            if (!localStorage.getItem('theme')) {
                setTheme(e.matches ? 'dark' : 'light');
            }
        };

        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    const toggleTheme = useCallback(() => {
        if (isTransitioning) return;

        const newTheme = theme === 'light' ? 'dark' : 'light';
        setIsTransitioning(true);

        const overlay = document.createElement('div');
        overlay.className = 'theme-blur-overlay';
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.right = '0';
        overlay.style.bottom = '0';
        overlay.style.pointerEvents = 'none';
        overlay.style.zIndex = '99999';
        overlay.style.background = 'transparent';
        overlay.style.backdropFilter = 'blur(0px)';
        overlay.style.webkitBackdropFilter = 'blur(0px)';
        overlay.style.transition = 'backdrop-filter 0.3s ease, -webkit-backdrop-filter 0.3s ease';

        document.body.appendChild(overlay);
        overlayRef.current = overlay;

        requestAnimationFrame(() => {
            overlay.style.backdropFilter = 'blur(8px) saturate(0.8)';
            overlay.style.webkitBackdropFilter = 'blur(8px) saturate(0.8)';
        });

        setTimeout(() => {
            setTheme(newTheme);
        }, 150);

        setTimeout(() => {
            if (overlay) {
                overlay.style.backdropFilter = 'blur(0px)';
                overlay.style.webkitBackdropFilter = 'blur(0px)';
            }
        }, 250);

        setTimeout(() => {
            if (overlayRef.current) {
                overlayRef.current.remove();
                overlayRef.current = null;
            }
            setIsTransitioning(false);
        }, 450);
    }, [theme, isTransitioning]);

    const isDark = theme === 'dark';

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, isDark, isTransitioning }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

export default ThemeContext;
