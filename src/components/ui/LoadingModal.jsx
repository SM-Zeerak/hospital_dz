/**
 * LoadingModal Component - Professional loading modal with slide animation
 * @param {boolean} visible - Whether the modal is visible
 * @param {string} message - Loading message (default: 'Loading...')
 * @param {string} position - Modal position: 'center' | 'top' | 'bottom' (default: 'center')
 * @param {ReactNode} children - Optional custom content instead of default spinner
 * @param {Object} props - Additional props
 */

import PropTypes from 'prop-types';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import styled, { css, keyframes } from 'styled-components';
import Container from '@components/ui/Container';
import GlassPanel from '@components/ui/GlassPanel';
import { theme, fontFamily } from '@theme/theme';
import { slideInUp, fadeIn, fadeOut, fadeInUp } from '@theme/animations';

const ModalOverlay = styled.div`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    z-index: 9999;
    display: flex;
    align-items: ${({ $position }) => {
        if ($position === 'top') return 'flex-start';
        if ($position === 'bottom') return 'flex-end';
        return 'center';
    }};
    justify-content: center;
    padding: ${({ theme: t }) => t?.spacing?.lg || theme.spacing.lg};
    ${({ $visible }) => css`
        animation: ${$visible ? fadeIn : fadeOut} 0.3s ease-out;
    `}
    pointer-events: ${({ $visible }) => ($visible ? 'auto' : 'none')};
    opacity: ${({ $visible }) => ($visible ? 1 : 0)};
    transition: opacity 0.3s ease-out;
`;

const slideInDown = keyframes`
    from {
        transform: translateY(-50px);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
`;

const StyledLoadingModal = styled(GlassPanel)`
    position: relative;
    max-width: 400px;
    width: 100%;
    padding: ${({ theme: t }) => t?.spacing?.xl || theme.spacing.xl};
    ${({ $position, $visible }) => {
        if (!$visible) return css`animation: none;`;
        if ($position === 'top') return css`animation: ${slideInDown} 0.5s cubic-bezier(0.16, 1, 0.3, 1);`;
        if ($position === 'bottom') return css`animation: ${slideInUp} 0.5s cubic-bezier(0.16, 1, 0.3, 1);`;
        return css`animation: ${fadeInUp} 0.5s cubic-bezier(0.16, 1, 0.3, 1);`;
    }}
    margin-top: ${({ $position }) => ($position === 'top' ? theme.spacing.xl : '0')};
    margin-bottom: ${({ $position }) => ($position === 'bottom' ? theme.spacing.xl : '0')};
    transform: ${({ $visible, $position }) => {
        if ($visible) return 'translateY(0) scale(1)';
        if ($position === 'top') return 'translateY(-30px) scale(0.95)';
        if ($position === 'bottom') return 'translateY(30px) scale(0.95)';
        return 'translateY(30px) scale(0.95)';
    }};
    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    opacity: ${({ $visible }) => ($visible ? 1 : 0)};
`;

const LoadingContent = styled(Container)`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: ${({ theme: t }) => t?.spacing?.lg || theme.spacing.lg};
    text-align: center;
`;

const LoadingMessage = styled.p`
    font-family: ${fontFamily};
    font-size: 16px;
    font-weight: 500;
    color: ${({ theme: t }) => t?.colors?.text?.primary || theme.colors.text.primary};
    margin: 0;
    line-height: 1.5;
`;

const LoadingSpinner = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    
    .ant-spin {
        .ant-spin-dot {
            i {
                background-color: ${({ theme: t }) => t?.colors?.primary || theme.colors.primary};
            }
        }
    }
`;

const LoadingModal = ({ visible, message = 'Loading...', position = 'center', children, ...props }) => {
    if (!visible) return null;

    return (
        <ModalOverlay $visible={visible} $position={position} {...props}>
            <StyledLoadingModal $display="flex" $flexDirection="column" $visible={visible} $position={position}>
                <LoadingContent>
                    {children || (
                        <>
                            <LoadingSpinner>
                                <Spin 
                                    size="large" 
                                    indicator={<LoadingOutlined style={{ fontSize: 32, color: theme.colors.primary }} spin />} 
                                />
                            </LoadingSpinner>
                            {message && <LoadingMessage>{message}</LoadingMessage>}
                        </>
                    )}
                </LoadingContent>
            </StyledLoadingModal>
        </ModalOverlay>
    );
};

LoadingModal.propTypes = {
    visible: PropTypes.bool.isRequired,
    message: PropTypes.string,
    position: PropTypes.oneOf(['center', 'top', 'bottom']),
    children: PropTypes.node,
};

export default LoadingModal;

