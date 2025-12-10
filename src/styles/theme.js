// Design System - Theme Configuration
// Daily Activity Tracker - Navgurukul

export const colors = {
    // Brand Colors
    primary: {
        main: '#f3604a',
        light: '#ff8a75',
        dark: '#c74835',
        contrast: '#ffffff',
    },

    // Secondary & Accent
    secondary: {
        main: '#6366F1',
        light: '#818CF8',
        dark: '#4F46E5',
        contrast: '#ffffff',
    },
    accent: {
        main: '#8B5CF6',
        light: '#A78BFA',
        dark: '#7C3AED',
    },

    // Semantic Colors
    success: {
        main: '#10B981',
        light: '#34D399',
        dark: '#059669',
        bg: 'rgba(16, 185, 129, 0.1)',
    },
    warning: {
        main: '#F59E0B',
        light: '#FBBF24',
        dark: '#D97706',
        bg: 'rgba(245, 158, 11, 0.1)',
    },
    error: {
        main: '#EF4444',
        light: '#F87171',
        dark: '#DC2626',
        bg: 'rgba(239, 68, 68, 0.1)',
    },
    info: {
        main: '#3B82F6',
        light: '#60A5FA',
        dark: '#2563EB',
        bg: 'rgba(59, 130, 246, 0.1)',
    },

    // Light Mode
    light: {
        background: '#F8FAFC',
        backgroundAlt: '#F1F5F9',
        surface: '#FFFFFF',
        surfaceHover: '#F8FAFC',
        border: '#E2E8F0',
        borderLight: '#F1F5F9',
        text: {
            primary: '#1E293B',
            secondary: '#64748B',
            tertiary: '#94A3B8',
            disabled: '#CBD5E1',
        },
        glass: {
            background: 'rgba(255, 255, 255, 0.7)',
            border: 'rgba(255, 255, 255, 0.2)',
            shadow: 'rgba(0, 0, 0, 0.1)',
        },
    },

    // Dark Mode
    dark: {
        background: '#0F172A',
        backgroundAlt: '#1E293B',
        surface: '#1E293B',
        surfaceHover: '#334155',
        border: '#334155',
        borderLight: '#475569',
        text: {
            primary: '#F1F5F9',
            secondary: '#94A3B8',
            tertiary: '#64748B',
            disabled: '#475569',
        },
        glass: {
            background: 'rgba(30, 41, 59, 0.8)',
            border: 'rgba(71, 85, 105, 0.3)',
            shadow: 'rgba(0, 0, 0, 0.3)',
        },
    },
};

export const spacing = {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    '2xl': '48px',
    '3xl': '64px',
};

export const borderRadius = {
    sm: '6px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    '2xl': '24px',
    full: '9999px',
};

export const shadows = {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    glass: '0 8px 32px rgba(0, 0, 0, 0.1)',
    glow: (color) => `0 0 20px ${color}40, 0 0 40px ${color}20`,
    cardHover: '0 20px 40px rgba(243, 96, 74, 0.15)',
};

export const typography = {
    fontFamily: {
        sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        mono: "'JetBrains Mono', 'Fira Code', monospace",
    },
    fontSize: {
        xs: '0.75rem',    // 12px
        sm: '0.875rem',   // 14px
        base: '1rem',     // 16px
        lg: '1.125rem',   // 18px
        xl: '1.25rem',    // 20px
        '2xl': '1.5rem',  // 24px
        '3xl': '1.875rem', // 30px
        '4xl': '2.25rem', // 36px
        '5xl': '3rem',    // 48px
    },
    fontWeight: {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
    },
    lineHeight: {
        tight: 1.25,
        normal: 1.5,
        relaxed: 1.75,
    },
};

export const transitions = {
    fast: '150ms ease',
    normal: '200ms ease',
    slow: '300ms ease',
    spring: '300ms cubic-bezier(0.68, -0.55, 0.265, 1.55)',
};

export const breakpoints = {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
};

export const zIndex = {
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
    toast: 1080,
    commandPalette: 1090,
};

// Glass morphism styles
export const glassStyles = {
    light: {
        background: 'rgba(255, 255, 255, 0.7)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
    },
    dark: {
        background: 'rgba(30, 41, 59, 0.8)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(71, 85, 105, 0.3)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    },
};

// Animation keyframes (for CSS-in-JS or styled-components)
export const keyframes = {
    fadeIn: {
        from: { opacity: 0 },
        to: { opacity: 1 },
    },
    slideUp: {
        from: { opacity: 0, transform: 'translateY(10px)' },
        to: { opacity: 1, transform: 'translateY(0)' },
    },
    slideDown: {
        from: { opacity: 0, transform: 'translateY(-10px)' },
        to: { opacity: 1, transform: 'translateY(0)' },
    },
    slideInRight: {
        from: { opacity: 0, transform: 'translateX(20px)' },
        to: { opacity: 1, transform: 'translateX(0)' },
    },
    scaleIn: {
        from: { opacity: 0, transform: 'scale(0.95)' },
        to: { opacity: 1, transform: 'scale(1)' },
    },
    pulse: {
        '0%, 100%': { opacity: 1 },
        '50%': { opacity: 0.5 },
    },
    shimmer: {
        '0%': { backgroundPosition: '-200% 0' },
        '100%': { backgroundPosition: '200% 0' },
    },
    spin: {
        from: { transform: 'rotate(0deg)' },
        to: { transform: 'rotate(360deg)' },
    },
};

// Theme object combining all
const theme = {
    colors,
    spacing,
    borderRadius,
    shadows,
    typography,
    transitions,
    breakpoints,
    zIndex,
    glassStyles,
    keyframes,
};

export default theme;
