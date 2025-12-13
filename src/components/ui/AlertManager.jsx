import PropTypes from 'prop-types';
import styled from 'styled-components';
import { Alert as AntdAlert } from 'antd';
import { theme } from '@theme/theme';

const defaultTheme = theme;

/**
 * AlertManager Component - Manages stackable alert notifications
 * @param {Array} alerts - Array of alert objects
 * @param {Function} onRemove - Function to remove an alert by id
 */
export const AlertManager = ({ alerts = [], onRemove }) => {
    if (!alerts || alerts.length === 0) {
        return null;
    }

    return (
        <AlertContainer>
            {alerts.map((alert, index) => (
                <StyledAlertWrapper key={alert.id} $index={index}>
                    <AntdAlert
                        type={alert.type}
                        message={alert.message}
                        description={alert.description}
                        closable
                        onClose={() => onRemove(alert.id)}
                        showIcon
                    />
                </StyledAlertWrapper>
            ))}
        </AlertContainer>
    );
};

export const AlertContainer = styled.div`
    position: fixed;
    z-index: 9999;
    display: flex;
    flex-direction: column;
    gap: ${({ theme: t = defaultTheme }) => t.spacing.sm};
    pointer-events: none;
    top: ${({ theme: t = defaultTheme }) => t.spacing.lg};
    right: ${({ theme: t = defaultTheme }) => t.spacing.lg};

    @media (max-width: 768px) {
        left: ${({ theme: t = defaultTheme }) => t.spacing.md};
        right: ${({ theme: t = defaultTheme }) => t.spacing.md};
        top: ${({ theme: t = defaultTheme }) => t.spacing.md};
    }
`;

export const StyledAlertWrapper = styled.div`
    pointer-events: auto;
    min-width: 300px;
    max-width: 400px;
    animation: slideInRight 0.3s ease-out;
    animation-delay: ${({ $index }) => $index * 0.1}s;

    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    .ant-alert {
        border-radius: ${({ theme: t = defaultTheme }) => t.borderRadius.md};
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
`;

AlertManager.propTypes = {
    alerts: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
            type: PropTypes.oneOf(['success', 'info', 'warning', 'error']),
            message: PropTypes.string.isRequired,
            description: PropTypes.string,
        })
    ),
    onRemove: PropTypes.func.isRequired,
};

export default AlertManager;
