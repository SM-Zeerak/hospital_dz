import PropTypes from 'prop-types';
import styled from 'styled-components';
import { DatePicker } from 'antd';
import { theme } from '@theme/theme';

const { RangePicker } = DatePicker;

const defaultTheme = theme;

/**
 * DateRangePicker Component - Reusable date range picker with theme-based styling
 * @param {string} size - DateRangePicker size (small, middle, large)
 * @param {string} $borderRadius - The border radius of the date range picker
 * @param {string} $height - The height of the date range picker
 * @param {string} $width - The width of the date range picker
 * @param {string} $minWidth - The min width of the date range picker
 * @param {string} $maxWidth - The max width of the date range picker
 * @param {string} $fontSize - The font size of the date range picker
 * @param {string} $padding - The padding of the date range picker
 * @param {string} $paddingTop - The padding top of the date range picker
 * @param {string} $paddingRight - The padding right of the date range picker
 * @param {string} $paddingBottom - The padding bottom of the date range picker
 * @param {string} $paddingLeft - The padding left of the date range picker
 * @param {string} $margin - The margin of the date range picker
 * @param {string} $marginTop - The margin top of the date range picker
 * @param {string} $marginRight - The margin right of the date range picker
 * @param {string} $marginBottom - The margin bottom of the date range picker
 * @param {string} $marginLeft - The margin left of the date range picker
 * @param {string} $backgroundColor - The background color of the date range picker
 * @param {string} $color - The text color of the date range picker
 * @param {string} $border - The border of the date range picker
 * @param {string} $borderColor - The border color of the date range picker
 * @param {string} $boxShadow - The box shadow of the date range picker
 * @param {Object} props - All other Ant Design RangePicker props
 */
export const DateRangePicker = ({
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
        <StyledDateRangePicker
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

export const StyledDateRangePicker = styled(RangePicker)`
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

    .ant-picker {
        ${({ $borderRadius }) => $borderRadius && `border-radius: ${$borderRadius} !important;`}
        ${({ $borderColor, theme: t = defaultTheme }) => `border-color: ${$borderColor || t.colors.border} !important;`}
    }

    &:hover .ant-picker {
        border-color: ${({ theme: t = defaultTheme }) => t.colors.primary} !important;
    }

    &.ant-picker-focused {
        border-color: ${({ theme: t = defaultTheme }) => t.colors.primary} !important;
        box-shadow: 0 0 0 2px ${({ theme: t = defaultTheme }) => t.colors.primary}33 !important;
    }
`;

DateRangePicker.propTypes = {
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

export default DateRangePicker;
