import PropTypes from 'prop-types';
import styled from 'styled-components';
import { Button as AntdButton } from 'antd';
import { theme } from '@theme/theme';

const defaultTheme = theme;

/**
 * Button Component - Reusable button with theme-based styling
 * @param {string} type - Button type (default, primary, dashed, link, text)
 * @param {string} size - Button size (small, middle, large)
 * @param {string} $borderRadius - The border radius of the button
 * @param {string} $height - The height of the button
 * @param {string} $width - The width of the button
 * @param {string} $minWidth - The min width of the button
 * @param {string} $maxWidth - The max width of the button
 * @param {string} $fontSize - The font size of the button
 * @param {string} $fontWeight - The font weight of the button
 * @param {string} $padding - The padding of the button
 * @param {string} $paddingTop - The padding top of the button
 * @param {string} $paddingRight - The padding right of the button
 * @param {string} $paddingBottom - The padding bottom of the button
 * @param {string} $paddingLeft - The padding left of the button
 * @param {string} $margin - The margin of the button
 * @param {string} $marginTop - The margin top of the button
 * @param {string} $marginRight - The margin right of the button
 * @param {string} $marginBottom - The margin bottom of the button
 * @param {string} $marginLeft - The margin left of the button
 * @param {string} $backgroundColor - The background color of the button
 * @param {string} $color - The text color of the button
 * @param {string} $border - The border of the button
 * @param {string} $borderColor - The border color of the button
 * @param {string} $boxShadow - The box shadow of the button
 * @param {string} $transition - The transition of the button
 * @param {Object} props - All other Ant Design Button props
 */
export const Button = ({
    type = 'default',
    size,
    $borderRadius,
    $height,
    $width,
    $minWidth,
    $maxWidth,
    $fontSize,
    $fontWeight,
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
    $transition,
    ...props
}) => {
    const defaultBorderRadius = $borderRadius || theme.borderRadius.md;
    const defaultHeight = $height || (size === 'small' ? '32px' : size === 'large' ? '48px' : '40px');
    const defaultFontSize = $fontSize || (size === 'small' ? '12px' : size === 'large' ? '16px' : '14px');

    return (
        <StyledButton
            type={type}
            size={size}
            $borderRadius={defaultBorderRadius}
            $height={defaultHeight}
            $width={$width}
            $minWidth={$minWidth}
            $maxWidth={$maxWidth}
            $fontSize={defaultFontSize}
            $fontWeight={$fontWeight || '500'}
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
            $transition={$transition || 'all 0.3s ease'}
            {...props}
        />
    );
};

export const StyledButton = styled(AntdButton)`
    ${({ $borderRadius }) => $borderRadius && `border-radius: ${$borderRadius};`}
    ${({ $height }) => $height && `height: ${$height};`}
    ${({ $width }) => $width && `width: ${$width};`}
    ${({ $minWidth }) => $minWidth && `min-width: ${$minWidth};`}
    ${({ $maxWidth }) => $maxWidth && `max-width: ${$maxWidth};`}
    ${({ $fontSize }) => $fontSize && `font-size: ${$fontSize};`}
    ${({ $fontWeight }) => $fontWeight && `font-weight: ${$fontWeight};`}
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
    ${({ $transition }) => $transition && `transition: ${$transition};`}

    &.ant-btn-primary {
        background: ${({ theme: t = defaultTheme }) => t.colors.primary};
        border-color: ${({ theme: t = defaultTheme }) => t.colors.primary};

        &:hover {
            background: ${({ theme: t = defaultTheme }) => t.colors.primary}dd;
            border-color: ${({ theme: t = defaultTheme }) => t.colors.primary}dd;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px ${({ theme: t = defaultTheme }) => t.colors.primary}44;
        }

        &:active {
            transform: translateY(0);
        }
    }

    &.ant-btn-default {
        border-color: ${({ theme: t = defaultTheme }) => t.colors.border};

        &:hover {
            border-color: ${({ theme: t = defaultTheme }) => t.colors.primary};
            color: ${({ theme: t = defaultTheme }) => t.colors.primary};
        }
    }
`;

Button.propTypes = {
    type: PropTypes.oneOf(['default', 'primary', 'dashed', 'link', 'text']),
    size: PropTypes.oneOf(['small', 'middle', 'large']),
    $borderRadius: PropTypes.string,
    $height: PropTypes.string,
    $width: PropTypes.string,
    $minWidth: PropTypes.string,
    $maxWidth: PropTypes.string,
    $fontSize: PropTypes.string,
    $fontWeight: PropTypes.string,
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
    $transition: PropTypes.string,
};

export default Button;
