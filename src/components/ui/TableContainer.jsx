/**
 * TableContainer Component - Professional table wrapper with title and search
 * @param {string} title - Table title
 * @param {boolean} showSearch - Whether to show search input
 * @param {string} searchPlaceholder - Placeholder text for search input
 * @param {function} onSearch - Callback function for search (receives search value)
 * @param {ReactNode} extra - Extra content to display in header (actions, buttons, etc.)
 * @param {Object} props - All other Table component props
 */

import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { HiOutlineSearch } from 'react-icons/hi';
import Table from './Table';
import Input from './Input';
import Container from './Container';
import { theme } from '@theme/theme';

const defaultTheme = theme;

export const TableContainerWrapper = styled(Container)`
    background: ${({ theme: t }) => (t?.colors?.background?.default || defaultTheme.colors.background.default)};
    border-radius: ${({ theme: t }) => (t?.borderRadius?.lg || defaultTheme.borderRadius.lg)};
    border: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};
    box-shadow: ${({ theme: t }) => {
        const isDark = t?.colors?.background?.default === '#141414';
        if (isDark) return 'none';
        return '0 2px 8px rgba(0, 0, 0, 0.06), 0 1px 4px rgba(0, 0, 0, 0.04)';
    }};
    padding: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    overflow: hidden;

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
        border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)};
    }
`;

export const TableHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    flex-wrap: wrap;
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        flex-direction: column;
        align-items: stretch;
        margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
        gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    }
`;

export const TableTitle = styled.h3`
    font-size: 20px;
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    font-family: "Montserrat Alternates", sans-serif;
    margin: 0;
    line-height: 1.4;

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.lg || defaultTheme.breakpoints.lg}) {
        font-size: 18px;
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        font-size: 16px;
    }
`;

export const TableHeaderRight = styled.div`
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    flex-wrap: wrap;

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        width: 100%;
        flex-direction: column;
        gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};

        > * {
            width: 100%;
        }
    }
`;

export const SearchWrapper = styled.div`
    position: relative;
    min-width: 280px;

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        min-width: 100%;
        width: 100%;
    }

    .search-icon {
        position: absolute;
        left: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
        top: 50%;
        transform: translateY(-50%);
        color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
        font-size: 18px;
        z-index: 1;
        pointer-events: none;
    }

    input {
        padding-left: ${({ theme: t }) => `calc(${t?.spacing?.xl || defaultTheme.spacing.xl} + ${t?.spacing?.lg || defaultTheme.spacing.lg})`};
    }
`;

export const TableContent = styled.div`
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;

    /* Custom scrollbar - only show when needed */
    &::-webkit-scrollbar {
        height: 6px;
    }

    &::-webkit-scrollbar-track {
        background: transparent;
        border-radius: ${({ theme: t }) => t?.borderRadius?.sm || defaultTheme.borderRadius.sm};
    }

    &::-webkit-scrollbar-thumb {
        background: ${({ theme: t }) => t?.colors?.border || defaultTheme.colors.border};
        border-radius: ${({ theme: t }) => t?.borderRadius?.sm || defaultTheme.borderRadius.sm};
        opacity: 0.3;

        &:hover {
            opacity: 1;
            background: ${({ theme: t }) => t?.colors?.primary || defaultTheme.colors.primary};
        }
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        overflow-x: visible;
    }
`;

const TableContainer = ({
    title,
    showSearch = true,
    searchPlaceholder = 'Search...',
    onSearch,
    extra,
    dataSource = [],
    columns = [],
    onRow,
    ...tableProps
}) => {
    const [searchValue, setSearchValue] = useState('');

    // Filter data based on search value
    const filteredDataSource = useMemo(() => {
        if (!searchValue || !showSearch) {
            return dataSource;
        }

        const lowerSearch = searchValue.toLowerCase().trim();
        if (!lowerSearch) return dataSource;

        return dataSource.filter((record) => {
            return columns.some((column) => {
                // Skip action columns and columns without dataIndex
                if (column.key === 'action' || (!column.dataIndex && !column.key)) {
                    return false;
                }

                const dataIndex = column.dataIndex || column.key;
                if (!dataIndex || dataIndex === 'action') return false;

                const value = record[dataIndex];
                if (value === null || value === undefined || value === '') return false;

                // Convert value to string and search
                let searchableValue = '';
                
                if (typeof value === 'object') {
                    // Skip objects (could be complex data)
                    if (Array.isArray(value)) {
                        searchableValue = value.join(' ');
                    } else {
                        return false;
                    }
                } else {
                    searchableValue = String(value);
                }

                return searchableValue.toLowerCase().includes(lowerSearch);
            });
        });
    }, [dataSource, searchValue, columns, showSearch]);

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchValue(value);
        if (onSearch) {
            onSearch(value);
        }
    };

    return (
        <TableContainerWrapper>
            {(title || showSearch || extra) && (
                <TableHeader>
                    {title && <TableTitle>{title}</TableTitle>}
                    <TableHeaderRight>
                        {showSearch && (
                            <SearchWrapper>
                                <HiOutlineSearch className="search-icon" />
                                <Input
                                    size="large"
                                    placeholder={searchPlaceholder}
                                    value={searchValue}
                                    onChange={handleSearchChange}
                                    $width="100%"
                                    $borderRadius={defaultTheme.borderRadius.md}
                                    $placeholderColor={defaultTheme.colors.text.secondary}
                                />
                            </SearchWrapper>
                        )}
                        {extra && extra}
                    </TableHeaderRight>
                </TableHeader>
            )}
            <TableContent>
                <Table
                    {...tableProps}
                    dataSource={filteredDataSource}
                    columns={columns}
                    scrollable={false}
                    onRow={onRow}
                />
            </TableContent>
        </TableContainerWrapper>
    );
};

TableContainer.propTypes = {
    title: PropTypes.string,
    showSearch: PropTypes.bool,
    searchPlaceholder: PropTypes.string,
    onSearch: PropTypes.func,
    extra: PropTypes.node,
    dataSource: PropTypes.array,
    columns: PropTypes.array,
};

export default TableContainer;

