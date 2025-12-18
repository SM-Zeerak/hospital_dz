// Reusable Text component with theme-based styling

import PropTypes from 'prop-types';
import styled from 'styled-components';
import { theme, responsive } from '@theme/theme';

const defaultTheme = theme;
const defaultFontSize = responsive.fontSize.body.default || '16px';

const StyledText = styled.span`
    color: ${({ $color, theme: t }) => 
        $color || (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    font-size: ${({ $fontSize, theme: t }) => 
        $fontSize || (t?.fontSize?.body || defaultFontSize)};
    font-weight: ${({ $fontWeight }) => $fontWeight || 'normal'};
    line-height: ${({ $lineHeight }) => $lineHeight || 'normal'};
    margin: ${({ $margin }) => $margin || 0};
    margin-top: ${({ $marginTop }) => $marginTop || 'unset'};
    margin-right: ${({ $marginRight }) => $marginRight || 'unset'};
    margin-bottom: ${({ $marginBottom }) => $marginBottom || 'unset'};
    margin-left: ${({ $marginLeft }) => $marginLeft || 'unset'};
    padding: ${({ $padding }) => $padding || 0};
    text-align: ${({ $textAlign }) => $textAlign || 'left'};
    display: ${({ $display }) => $display || 'inline'};
`;

/**
 * Text Component - Reusable text with theme-based styling
 * @param {string} $color - Text color (uses theme.colors.text.primary by default)
 * @param {string} $fontSize - Font size (uses theme.fontSize.body by default)
 * @param {string} $fontWeight - Font weight (normal, 400, 500, 600, 700, etc.)
 * @param {string} $lineHeight - Line height
 * @param {string} $margin - Margin
 * @param {string} $marginTop - Margin top
 * @param {string} $marginRight - Margin right
 * @param {string} $marginBottom - Margin bottom
 * @param {string} $marginLeft - Margin left
 * @param {string} $padding - Padding
 * @param {string} $textAlign - Text alignment (left, center, right)
 * @param {string} $display - Display type (inline, block, inline-block)
 * @param {Object} props - All other standard HTML props
 */
export const Text = ({
    children,
    $color,
    $fontSize,
    $fontWeight,
    $lineHeight,
    $margin,
    $marginTop,
    $marginRight,
    $marginBottom,
    $marginLeft,
    $padding,
    $textAlign,
    $display,
    ...props
}) => {
    return (
        <StyledText
            $color={$color}
            $fontSize={$fontSize}
            $fontWeight={$fontWeight}
            $lineHeight={$lineHeight}
            $margin={$margin}
            $marginTop={$marginTop}
            $marginRight={$marginRight}
            $marginBottom={$marginBottom}
            $marginLeft={$marginLeft}
            $padding={$padding}
            $textAlign={$textAlign}
            $display={$display}
            {...props}
        >
            {children}
        </StyledText>
    );
};

Text.propTypes = {
    children: PropTypes.node.isRequired,
    $color: PropTypes.string,
    $fontSize: PropTypes.string,
    $fontWeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    $lineHeight: PropTypes.string,
    $margin: PropTypes.string,
    $marginTop: PropTypes.string,
    $marginRight: PropTypes.string,
    $marginBottom: PropTypes.string,
    $marginLeft: PropTypes.string,
    $padding: PropTypes.string,
    $textAlign: PropTypes.string,
    $display: PropTypes.string,
};

export default Text;

