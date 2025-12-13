import PropTypes from 'prop-types';
import styled from 'styled-components';
import { Input as AntdInput } from 'antd';
import { theme } from '@theme/theme';

const defaultTheme = theme;

/**
 * Input Component - Reusable input with theme-based styling
 * @param {string} type - Input type (text, password, email, number, etc.)
 * @param {boolean} password - Whether to use password input
 * @param {string} size - Input size (small, middle, large)
 * @param {string} $borderRadius - The border radius of the input
 * @param {string} $height - The height of the input
 * @param {string} $width - The width of the input
 * @param {string} $minWidth - The min width of the input
 * @param {string} $maxWidth - The max width of the input
 * @param {string} $fontSize - The font size of the input
 * @param {string} $padding - The padding of the input
 * @param {string} $paddingTop - The padding top of the input
 * @param {string} $paddingRight - The padding right of the input
 * @param {string} $paddingBottom - The padding bottom of the input
 * @param {string} $paddingLeft - The padding left of the input
 * @param {string} $margin - The margin of the input
 * @param {string} $marginTop - The margin top of the input
 * @param {string} $marginRight - The margin right of the input
 * @param {string} $marginBottom - The margin bottom of the input
 * @param {string} $marginLeft - The margin left of the input
 * @param {string} $backgroundColor - The background color of the input
 * @param {string} $color - The text color of the input
 * @param {string} $border - The border of the input
 * @param {string} $borderColor - The border color of the input
 * @param {string} $boxShadow - The box shadow of the input
 * @param {string} $placeholderColor - The placeholder color of the input
 * @param {Object} props - All other Ant Design Input props
 */
export const Input = ({
    type = 'text',
    password = false,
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
    $placeholderColor,
    ...props
}) => {
    const defaultBorderRadius = $borderRadius || theme.borderRadius.md;
    const defaultHeight = $height || (size === 'small' ? '32px' : size === 'large' ? '48px' : '40px');
    const defaultFontSize = $fontSize || (size === 'small' ? '12px' : size === 'large' ? '16px' : '14px');
    const defaultPadding = $padding || `${theme.spacing.sm} ${theme.spacing.md}`;

    if (password || type === 'password') {
        return (
            <StyledInputPassword
                type="password"
                size={size}
                $borderRadius={defaultBorderRadius}
                $height={defaultHeight}
                $width={$width}
                $minWidth={$minWidth}
                $maxWidth={$maxWidth}
                $fontSize={defaultFontSize}
                $padding={defaultPadding}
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
                $placeholderColor={$placeholderColor}
                {...props}
            />
        );
    }

    return (
        <StyledInput
            type={type}
            size={size}
            $borderRadius={defaultBorderRadius}
            $height={defaultHeight}
            $width={$width}
            $minWidth={$minWidth}
            $maxWidth={$maxWidth}
            $fontSize={defaultFontSize}
            $padding={defaultPadding}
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
            $placeholderColor={$placeholderColor}
            {...props}
        />
    );
};

export const StyledInput = styled(AntdInput)`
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

    border-color: ${({ $borderColor, theme: t = defaultTheme }) => $borderColor || t.colors.border};

    &:hover {
        border-color: ${({ theme: t = defaultTheme }) => t.colors.primary};
    }

    &:focus,
    &.ant-input-focused {
        border-color: ${({ theme: t = defaultTheme }) => t.colors.primary};
        box-shadow: 0 0 0 2px ${({ theme: t = defaultTheme }) => t.colors.primary}33;
    }

    &::placeholder {
        color: ${({ $placeholderColor, theme: t = defaultTheme }) => $placeholderColor || t.colors.text.secondary || '#64748b'};
        opacity: 0.6;
    }

    input {
        &::placeholder {
            color: ${({ $placeholderColor, theme: t = defaultTheme }) => $placeholderColor || t.colors.text.secondary || '#64748b'};
            opacity: 0.6;
        }
    }
`;

export const StyledInputPassword = styled(AntdInput.Password)`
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

    border-color: ${({ $borderColor, theme: t = defaultTheme }) => $borderColor || t.colors.border};

    &:hover {
        border-color: ${({ theme: t = defaultTheme }) => t.colors.primary};
    }

    &:focus,
    &.ant-input-focused {
        border-color: ${({ theme: t = defaultTheme }) => t.colors.primary};
        box-shadow: 0 0 0 2px ${({ theme: t = defaultTheme }) => t.colors.primary}33;
    }

    .ant-input {
        ${({ $borderRadius }) => $borderRadius && `border-radius: ${$borderRadius};`}
        
        &::placeholder {
            color: ${({ $placeholderColor, theme: t = defaultTheme }) => $placeholderColor || t.colors.text.secondary || '#64748b'};
            opacity: 0.6;
        }
    }

    .ant-input-password-icon {
        color: ${({ theme: t = defaultTheme }) => t.colors.text.secondary || '#64748b'};
    }
`;

Input.propTypes = {
    type: PropTypes.string,
    password: PropTypes.bool,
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
    $placeholderColor: PropTypes.string,
};

export default Input;
