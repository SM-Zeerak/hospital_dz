// Global animation definitions and keyframes

import { keyframes } from 'styled-components';

// Fade animations
export const fadeIn = keyframes`
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
`;

export const fadeOut = keyframes`
    from {
        opacity: 1;
    }
    to {
        opacity: 0;
    }
`;

// Slide animations
export const slideInLeft = keyframes`
    from {
        transform: translateX(-100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
`;

export const slideOutLeft = keyframes`
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(-100%);
        opacity: 0;
    }
`;

export const slideInRight = keyframes`
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
`;

export const slideOutRight = keyframes`
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(100%);
        opacity: 0;
    }
`;

export const slideInUp = keyframes`
    from {
        transform: translateY(100%);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
`;

export const fadeInUp = keyframes`
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

export const slideOutDown = keyframes`
    from {
        transform: translateY(0);
        opacity: 1;
    }
    to {
        transform: translateY(100%);
        opacity: 0;
    }
`;

// Scale animations
export const scaleIn = keyframes`
    from {
        transform: scale(0.8);
        opacity: 0;
    }
    to {
        transform: scale(1);
        opacity: 1;
    }
`;

export const scaleOut = keyframes`
    from {
        transform: scale(1);
        opacity: 1;
    }
    to {
        transform: scale(0.8);
        opacity: 0;
    }
`;

// Rotate animations
export const rotateIn = keyframes`
    from {
        transform: rotate(-180deg);
        opacity: 0;
    }
    to {
        transform: rotate(0deg);
        opacity: 1;
    }
`;

export const rotateOut = keyframes`
    from {
        transform: rotate(0deg);
        opacity: 1;
    }
    to {
        transform: rotate(180deg);
        opacity: 0;
    }
`;

// Zoom animations
export const zoomIn = keyframes`
    from {
        transform: scale(0);
        opacity: 0;
    }
    to {
        transform: scale(1);
        opacity: 1;
    }
`;

export const zoomOut = keyframes`
    from {
        transform: scale(1);
        opacity: 1;
    }
    to {
        transform: scale(0);
        opacity: 0;
    }
`;

// Bounce animations
export const bounceIn = keyframes`
    0% {
        transform: scale(0.3);
        opacity: 0;
    }
    50% {
        transform: scale(1.05);
    }
    70% {
        transform: scale(0.9);
    }
    100% {
        transform: scale(1);
        opacity: 1;
    }
`;

export const bounceOut = keyframes`
    0% {
        transform: scale(1);
        opacity: 1;
    }
    30% {
        transform: scale(1.05);
    }
    100% {
        transform: scale(0.3);
        opacity: 0;
    }
`;

// Animation presets for sidebar
export const SIDEBAR_ANIMATIONS = {
    fade: {
        name: 'Fade',
        enter: fadeIn,
        exit: fadeOut,
        duration: '0.3s',
    },
    slideLeft: {
        name: 'Slide Left',
        enter: slideInLeft,
        exit: slideOutLeft,
        duration: '0.3s',
    },
    slideRight: {
        name: 'Slide Right',
        enter: slideInRight,
        exit: slideOutRight,
        duration: '0.3s',
    },
    scale: {
        name: 'Scale',
        enter: scaleIn,
        exit: scaleOut,
        duration: '0.3s',
    },
    zoom: {
        name: 'Zoom',
        enter: zoomIn,
        exit: zoomOut,
        duration: '0.3s',
    },
    bounce: {
        name: 'Bounce',
        enter: bounceIn,
        exit: bounceOut,
        duration: '0.5s',
    },
};

// Animation timing functions
export const EASING = {
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    linear: 'linear',
    cubicBezier: 'cubic-bezier(0.4, 0, 0.2, 1)',
    cubicBezierSmooth: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
};

// Helper function to get animation CSS
export const getAnimation = (animationType, direction = 'enter', duration = '0.3s', easing = EASING.cubicBezier) => {
    const animation = SIDEBAR_ANIMATIONS[animationType];
    if (!animation) return 'none';
    
    const keyframe = direction === 'enter' ? animation.enter : animation.exit;
    return `${keyframe.getName()} ${duration} ${easing}`;
};

