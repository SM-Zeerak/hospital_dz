/**
 * PageWrapper Component - Full-screen background wrapper with overlay
 * @param {ReactNode} children - Content to display
 * @param {string} backgroundImage - Background image URL
 * @param {string} overlayOpacity - Overlay opacity (default: 0.6)
 * @param {Object} props - Additional props passed to the wrapper
 */

import PropTypes from 'prop-types';
import styled from 'styled-components';
import { theme } from '@theme/theme';

const StyledPageWrapper = styled.div`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    min-height: 100vh;
    width: 100vw;
    display: flex;
    align-items: center;
    justify-content: center;
    background-image: url(${({ $backgroundImage }) => $backgroundImage});
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    padding: ${({ theme: t }) => t?.spacing?.lg || theme.spacing.lg};
    overflow: auto;
    z-index: 1;

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: 
            linear-gradient(135deg, rgba(0, 0, 0, ${({ $overlayOpacity }) => $overlayOpacity || 0.6}) 0%, rgba(0, 0, 0, ${({ $overlayOpacity }) => ($overlayOpacity || 0.6) * 0.83}) 100%),
            radial-gradient(circle at 50% 50%, rgba(0, 0, 0, ${({ $overlayOpacity }) => ($overlayOpacity || 0.6) * 0.5}) 0%, transparent 70%);
        backdrop-filter: blur(3px);
        -webkit-backdrop-filter: blur(3px);
        pointer-events: none;
        z-index: 0;
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || theme.breakpoints.xs}) {
        background-image: none;
        background-color: ${({ theme: t }) => t?.colors?.background?.default || theme.colors.background.default};
        padding: 0;

        &::before {
            display: none;
        }
    }

    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.xs || theme.breakpoints.xs) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.sm || theme.breakpoints.sm}) {
        padding: ${({ theme: t }) => t?.spacing?.md || theme.spacing.md};
    }
`;

const PageWrapper = ({ children, backgroundImage, overlayOpacity, ...props }) => {
    return (
        <StyledPageWrapper $backgroundImage={backgroundImage} $overlayOpacity={overlayOpacity} {...props}>
            {children}
        </StyledPageWrapper>
    );
};

PageWrapper.propTypes = {
    children: PropTypes.node.isRequired,
    backgroundImage: PropTypes.string,
    overlayOpacity: PropTypes.number,
};

export default PageWrapper;

