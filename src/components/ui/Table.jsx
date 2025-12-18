import PropTypes from 'prop-types';
import styled from 'styled-components';
import { Table as AntdTable } from 'antd';
import { theme } from '@theme/theme';

const defaultTheme = theme;

const tableConfig = {
    fontSize: {
        default: '14px',
        sm: '12px',
        lg: '16px',
    },
};

/**
 * Table Component - Reusable table with theme-based styling and responsive scroll
 * @param {string} size - Table size (sm, default, lg)
 * @param {string} variant - Table variant (default, primary, secondary)
 * @param {boolean} scrollable - Whether to enable horizontal scroll wrapper
 * @param {Object} props - All other Ant Design Table props
 */
export const Table = ({
    size = 'default',
    variant = 'default',
    scrollable = true,
    ...props
}) => {
    const config = {
        fontSize: tableConfig.fontSize[size] || tableConfig.fontSize.default,
        ...props.style,
    };

    const tableProps = {
        ...props,
        style: config,
    };

    if (scrollable) {
        return (
            <StyledTableWrapper>
                <StyledTable {...tableProps} />
            </StyledTableWrapper>
        );
    }

    return <StyledTable {...tableProps} />;
};

export const StyledTableWrapper = styled.div`
    width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;

    @media (max-width: ${({ theme: t = defaultTheme }) => t.breakpoints?.sm || '768px'}) {
        overflow-x: visible;
    }

    &::-webkit-scrollbar {
        height: 6px;
    }

    &::-webkit-scrollbar-track {
        background: ${({ theme: t = defaultTheme }) => t.colors.background.paper};
        border-radius: ${({ theme: t = defaultTheme }) => t.borderRadius.sm};
    }

    &::-webkit-scrollbar-thumb {
        background: ${({ theme: t = defaultTheme }) => t.colors.border};
        border-radius: ${({ theme: t = defaultTheme }) => t.borderRadius.sm};

        &:hover {
            background: ${({ theme: t = defaultTheme }) => t.colors.primary};
        }
    }
`;

export const StyledTable = styled(AntdTable)`
    width: 100%;

    .ant-table {
        border-radius: ${({ theme: t = defaultTheme }) => t.borderRadius.md};
        overflow: hidden;
        border: 1px solid ${({ theme: t = defaultTheme }) => t.colors.border};
    }

    .ant-table-container {
        border-radius: ${({ theme: t = defaultTheme }) => t.borderRadius.md};
    }

    .ant-table-thead > tr > th {
        background: ${({ theme: t = defaultTheme }) => t.colors.background.paper};
        font-weight: 600;
        border-bottom: 2px solid ${({ theme: t = defaultTheme }) => t.colors.border};
        padding: ${({ theme: t = defaultTheme }) => t.spacing?.md || '16px'} ${({ theme: t = defaultTheme }) => t.spacing?.lg || '24px'};
        white-space: normal;
        word-wrap: break-word;
        color: ${({ theme: t = defaultTheme }) => t.colors.text.primary};
        font-family: "Montserrat Alternates", sans-serif;
        font-size: 14px;

        @media (max-width: ${({ theme: t = defaultTheme }) => t.breakpoints?.sm || '768px'}) {
            padding: ${({ theme: t = defaultTheme }) => t.spacing?.sm || '12px'} ${({ theme: t = defaultTheme }) => t.spacing?.md || '16px'};
            font-size: 13px;
        }
    }

    .ant-table-tbody > tr > td {
        padding: ${({ theme: t = defaultTheme }) => t.spacing?.md || '16px'} ${({ theme: t = defaultTheme }) => t.spacing?.lg || '24px'};
        color: ${({ theme: t = defaultTheme }) => t.colors.text.primary};
        font-family: "Montserrat Alternates", sans-serif;
        font-size: 14px;
        border-bottom: 1px solid ${({ theme: t = defaultTheme }) => t.colors.border};

        @media (max-width: ${({ theme: t = defaultTheme }) => t.breakpoints?.sm || '768px'}) {
            padding: ${({ theme: t = defaultTheme }) => t.spacing?.sm || '12px'} ${({ theme: t = defaultTheme }) => t.spacing?.md || '16px'};
            font-size: 13px;
        }
    }

    .ant-table-tbody > tr {
        transition: background-color 0.2s ease;

        &:hover > td {
            background: ${({ theme: t = defaultTheme }) => t.colors.background.light};
        }

        &:last-child > td {
            border-bottom: none;
        }
    }

    /* Style for clickable rows */
    .ant-table-tbody > tr[style*="cursor: pointer"] {
        &:hover {
            background-color: ${({ theme: t = defaultTheme }) => t.colors.background.light} !important;
        }

        &:active {
            background-color: ${({ theme: t = defaultTheme }) => t.colors.background.paper} !important;
        }
    }

    .ant-table-pagination {
        margin-top: ${({ theme: t = defaultTheme }) => t.spacing?.lg || '24px'};
        margin-bottom: 0;

        @media (max-width: ${({ theme: t = defaultTheme }) => t.breakpoints?.sm || '768px'}) {
            margin-top: ${({ theme: t = defaultTheme }) => t.spacing?.md || '16px'};
        }
    }
`;

Table.propTypes = {
    size: PropTypes.oneOf(['sm', 'default', 'lg']),
    variant: PropTypes.oneOf(['default', 'primary', 'secondary']),
    scrollable: PropTypes.bool,
};

export default Table;
