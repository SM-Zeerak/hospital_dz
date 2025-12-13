import PropTypes from 'prop-types';
import styled from 'styled-components';
import { Select as AntdSelect } from 'antd';
import { theme } from '@theme/theme';

const defaultTheme = theme;

/**
 * Select Component - Reusable select dropdown with theme-based styling
 * @param {string} size - Select size (small, middle, large)
 * @param {string} $borderRadius - The border radius of the select
 * @param {string} $height - The height of the select
 * @param {string} $width - The width of the select
 * @param {string} $minWidth - The min width of the select
 * @param {string} $maxWidth - The max width of the select
 * @param {string} $fontSize - The font size of the select
 * @param {string} $padding - The padding of the select
 * @param {string} $paddingTop - The padding top of the select
 * @param {string} $paddingRight - The padding right of the select
 * @param {string} $paddingBottom - The padding bottom of the select
 * @param {string} $paddingLeft - The padding left of the select
 * @param {string} $margin - The margin of the select
 * @param {string} $marginTop - The margin top of the select
 * @param {string} $marginRight - The margin right of the select
 * @param {string} $marginBottom - The margin bottom of the select
 * @param {string} $marginLeft - The margin left of the select
 * @param {string} $backgroundColor - The background color of the select
 * @param {string} $color - The text color of the select
 * @param {string} $border - The border of the select
 * @param {string} $borderColor - The border color of the select
 * @param {string} $boxShadow - The box shadow of the select
 * @param {Object} props - All other Ant Design Select props
 */
export const Select = ({
    size,
    $borderRadius,
    $height,
    $width,
    $minWidth,
    $maxWidth,
    $fontSize,
    $padding,
    $paddingTop,
    $paddingRight,
    $paddingBottom,
    $paddingLeft,
    $margin,
    $marginTop,
    $marginRight,
    $marginBottom,
    $marginLeft,
    $backgroundColor,
    $color,
    $border,
    $borderColor,
    $boxShadow,
    ...props
}) => {
    const defaultBorderRadius = $borderRadius || theme.borderRadius.md;
    const defaultHeight = $height || (size === 'small' ? '32px' : size === 'large' ? '48px' : '40px');
    const defaultFontSize = $fontSize || (size === 'small' ? '12px' : size === 'large' ? '16px' : '14px');
    const defaultWidth = $width || '100%';

    return (
        <StyledSelect
            size={size}
            $borderRadius={defaultBorderRadius}
            $height={defaultHeight}
            $width={defaultWidth}
            $minWidth={$minWidth}
            $maxWidth={$maxWidth}
            $fontSize={defaultFontSize}
            $padding={$padding}
            $paddingTop={$paddingTop}
            $paddingRight={$paddingRight}
            $paddingBottom={$paddingBottom}
            $paddingLeft={$paddingLeft}
            $margin={$margin}
            $marginTop={$marginTop}
            $marginRight={$marginRight}
            $marginBottom={$marginBottom}
            $marginLeft={$marginLeft}
            $backgroundColor={$backgroundColor}
            $color={$color}
            $border={$border}
            $borderColor={$borderColor}
            $boxShadow={$boxShadow}
            {...props}
        />
    );
};

export const StyledSelect = styled(AntdSelect)`
    ${({ $borderRadius }) => $borderRadius && `border-radius: ${$borderRadius};`}
    ${({ $height }) => $height && `height: ${$height};`}
    ${({ $width }) => $width && `width: ${$width};`}
    ${({ $minWidth }) => $minWidth && `min-width: ${$minWidth};`}
    ${({ $maxWidth }) => $maxWidth && `max-width: ${$maxWidth};`}
    ${({ $fontSize }) => $fontSize && `font-size: ${$fontSize};`}
    ${({ $padding }) => $padding && `padding: ${$padding};`}
    ${({ $paddingTop }) => $paddingTop && `padding-top: ${$paddingTop};`}
    ${({ $paddingRight }) => $paddingRight && `padding-right: ${$paddingRight};`}
    ${({ $paddingBottom }) => $paddingBottom && `padding-bottom: ${$paddingBottom};`}
    ${({ $paddingLeft }) => $paddingLeft && `padding-left: ${$paddingLeft};`}
    ${({ $margin }) => $margin && `margin: ${$margin};`}
    ${({ $marginTop }) => $marginTop && `margin-top: ${$marginTop};`}
    ${({ $marginRight }) => $marginRight && `margin-right: ${$marginRight};`}
    ${({ $marginBottom }) => $marginBottom && `margin-bottom: ${$marginBottom};`}
    ${({ $marginLeft }) => $marginLeft && `margin-left: ${$marginLeft};`}
    ${({ $backgroundColor }) => $backgroundColor && `background-color: ${$backgroundColor};`}
    ${({ $color }) => $color && `color: ${$color};`}
    ${({ $border }) => $border && `border: ${$border};`}
    ${({ $borderColor }) => $borderColor && `border-color: ${$borderColor};`}
    ${({ $boxShadow }) => $boxShadow && `box-shadow: ${$boxShadow};`}

    .ant-select-selector {
        ${({ $borderRadius }) => $borderRadius && `border-radius: ${$borderRadius} !important;`}
        ${({ $borderColor, theme: t = defaultTheme }) => `border-color: ${$borderColor || t.colors.border} !important;`}
    }

    &:hover .ant-select-selector {
        border-color: ${({ theme: t = defaultTheme }) => t.colors.primary} !important;
    }

    &.ant-select-focused .ant-select-selector {
        border-color: ${({ theme: t = defaultTheme }) => t.colors.primary} !important;
        box-shadow: 0 0 0 2px ${({ theme: t = defaultTheme }) => t.colors.primary}33 !important;
    }
`;

Select.propTypes = {
    size: PropTypes.oneOf(['small', 'middle', 'large']),
    $borderRadius: PropTypes.string,
    $height: PropTypes.string,
    $width: PropTypes.string,
    $minWidth: PropTypes.string,
    $maxWidth: PropTypes.string,
    $fontSize: PropTypes.string,
    $padding: PropTypes.string,
    $paddingTop: PropTypes.string,
    $paddingRight: PropTypes.string,
    $paddingBottom: PropTypes.string,
    $paddingLeft: PropTypes.string,
    $margin: PropTypes.string,
    $marginTop: PropTypes.string,
    $marginRight: PropTypes.string,
    $marginBottom: PropTypes.string,
    $marginLeft: PropTypes.string,
    $backgroundColor: PropTypes.string,
    $color: PropTypes.string,
    $border: PropTypes.string,
    $borderColor: PropTypes.string,
    $boxShadow: PropTypes.string,
};

export default Select;
