/**
 * Link Component - Styled link with hover effects
 * @param {ReactNode} children - Link content
 * @param {string} href - Link URL
 * @param {string} variant - Link variant: 'primary' | 'secondary' (default: 'primary')
 * @param {Object} props - Additional props passed to the link (onClick, target, etc.)
 */

import PropTypes from 'prop-types';
import styled from 'styled-components';
import { theme } from '@theme/theme';

const StyledLink = styled.a`
    color: ${({ $variant, theme: t }) => {
        if ($variant === 'secondary') {
            return t?.colors?.secondary || theme.colors.secondary;
        }
        return t?.colors?.primary || theme.colors.primary;
    }};
    text-decoration: none;
    border-bottom: 1px solid ${({ $variant, theme: t }) => {
        if ($variant === 'secondary') {
            return t?.colors?.secondary || theme.colors.secondary;
        }
        return t?.colors?.primaryLight || theme.colors.primaryLight;
    }};
    transition: all 0.3s ease;
    cursor: pointer;
    font-weight: 600;

    &:hover {
        color: ${({ $variant, theme: t }) => {
            if ($variant === 'secondary') {
                return t?.colors?.secondary || theme.colors.secondary;
            }
            return t?.colors?.primaryDark || theme.colors.primaryDark;
        }};
        border-bottom-color: ${({ $variant, theme: t }) => {
            if ($variant === 'secondary') {
                return t?.colors?.secondary || theme.colors.secondary;
            }
            return t?.colors?.primaryDark || theme.colors.primaryDark;
        }};
    }
`;

const Link = ({ children, href, variant = 'primary', ...props }) => {
    return (
        <StyledLink href={href} $variant={variant} {...props}>
            {children}
        </StyledLink>
    );
};

Link.propTypes = {
    children: PropTypes.node.isRequired,
    href: PropTypes.string,
    variant: PropTypes.oneOf(['primary', 'secondary']),
};

export default Link;

