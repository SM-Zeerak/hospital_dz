/**
 * FormWrapper Component - Wrapper for form elements with consistent styling
 * @param {ReactNode} children - Form content
 * @param {Object} props - Additional props passed to the wrapper
 */

import PropTypes from 'prop-types';
import styled from 'styled-components';
import Container from '@components/ui/Container';
import { theme, fontFamily } from '@theme/theme';

const StyledFormWrapper = styled(Container)`
    width: 100%;
    margin-top: 0;

    .ant-form-item {
        margin-bottom: ${({ theme: t }) => (t?.spacing?.md || theme.spacing.md)};
    }

    .ant-form-item-label {
        padding-bottom: ${({ theme: t }) => (t?.spacing?.xs || theme.spacing.xs)};
        text-align: left;
    }

    .ant-form-item-label > label {
        color: ${({ theme: t }) => t?.colors?.text?.primary || theme.colors.text.primary};
        font-weight: 600;
        font-size: 14px;
        font-family: ${fontFamily};
        height: auto;
        line-height: 1.5;
    }

    .ant-form-item-explain-error {
        color: ${({ theme: t }) => t?.colors?.error || theme.colors.error};
        font-size: 12px;
        margin-top: ${({ theme: t }) => (t?.spacing?.xs || theme.spacing.xs)};
        text-align: left;
    }

    .ant-form-item-tooltip {
        color: ${({ theme: t }) => t?.colors?.text?.secondary || theme.colors.text.secondary};
    }

    /* Scrollbar styling for modal body */
    &::-webkit-scrollbar {
        width: 6px;
    }

    &::-webkit-scrollbar-track {
        background: ${({ theme: t }) => (t?.colors?.background?.paper || theme.colors.background.paper)};
        border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb {
        background: ${({ theme: t }) => (t?.colors?.border || theme.colors.border)};
        border-radius: 3px;

        &:hover {
            background: ${({ theme: t }) => (t?.colors?.text?.secondary || theme.colors.text.secondary)};
        }
    }
`;

const FormWrapper = ({ children, ...props }) => {
    return <StyledFormWrapper {...props}>{children}</StyledFormWrapper>;
};

FormWrapper.propTypes = {
    children: PropTypes.node.isRequired,
};

export default FormWrapper;

