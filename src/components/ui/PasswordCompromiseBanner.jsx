// Password compromise banner component for header

import { CloseOutlined } from '@ant-design/icons';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { theme } from '@theme/theme';

const defaultTheme = theme;

const BannerContainer = styled.div`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1001;
    height: 22px;
    background: #ff4d4f;
    display: flex;
    align-items: center;
    overflow: hidden;
    animation: slideDown 0.3s ease-out;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);

    @keyframes slideDown {
        from {
            transform: translateY(-100%);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;

const BannerContent = styled.div`
    display: flex;
    align-items: center;
    height: 100%;
    width: 100%;
    position: relative;
    overflow: hidden;
`;

const ScrollingText = styled.div`
    display: flex;
    align-items: center;
    white-space: nowrap;
    color: #ffffff;
    font-family: "Montserrat Alternates", sans-serif;
    font-size: 12px;
    font-weight: 500;
    padding: 0 ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    animation: ${({ $shouldScroll }) => ($shouldScroll ? 'marquee 30s linear infinite' : 'none')};

    @keyframes marquee {
        0% {
            transform: translateX(0);
        }
        100% {
            transform: translateX(-50%);
        }
    }
`;

const BannerLink = styled.a`
    color: #ffffff;
    text-decoration: none;
    font-weight: 600;
    margin: 0 8px;
    transition: all 0.3s ease;
    position: relative;
    cursor: pointer;

    &:hover {
        color: #ffccc7;
        text-decoration: underline;
    }

    &::after {
        content: '';
        position: absolute;
        bottom: -2px;
        left: 0;
        width: 0;
        height: 1px;
        background-color: #ffccc7;
        transition: width 0.3s ease;
    }

    &:hover::after {
        width: 100%;
    }
`;

const DismissButton = styled.button`
    position: absolute;
    right: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    background: transparent;
    border: none;
    color: #ffffff;
    cursor: pointer;
    padding: 0 4px;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    transition: all 0.3s ease;
    z-index: 10;

    &:hover {
        color: #ffccc7;
        background: rgba(255, 255, 255, 0.1);
    }
`;

const Separator = styled.span`
    color: rgba(255, 255, 255, 0.6);
    margin: 0 8px;
`;

const PasswordCompromiseBanner = ({ visible, onDismiss, onChangePassword, onContactAdmin, onHeightChange }) => {
    const bannerRef = useRef(null);
    const contentRef = useRef(null);
    const [shouldScroll, setShouldScroll] = useState(false);

    useEffect(() => {
        if (visible && bannerRef.current && onHeightChange) {
            const height = bannerRef.current.offsetHeight;
            onHeightChange(height);
        } else if (!visible && onHeightChange) {
            onHeightChange(0);
        }
    }, [visible, onHeightChange]);

    useEffect(() => {
        if (visible && contentRef.current && bannerRef.current) {
            const container = bannerRef.current;
            const content = contentRef.current;
            if (content.scrollWidth > container.offsetWidth - 60) {
                setShouldScroll(true);
            } else {
                setShouldScroll(false);
            }
        }
    }, [visible]);

    if (!visible) return null;

    const handleChangePassword = (e) => {
        e.preventDefault();
        onChangePassword();
    };

    const handleContactAdmin = (e) => {
        e.preventDefault();
        onContactAdmin();
    };

    const bannerContent = (
        <>
            <span>⚠️ Your password may be compromised. Your account was accessed from another device. For security, please</span>
            <BannerLink href="#" onClick={handleChangePassword}>
                change your password
            </BannerLink>
            <span>or</span>
            <BannerLink href="mailto:admin@example.com" onClick={handleContactAdmin}>
                contact admin
            </BannerLink>
        </>
    );

    return (
        <BannerContainer ref={bannerRef}>
            <BannerContent>
                <ScrollingText ref={contentRef} $shouldScroll={shouldScroll}>
                    {bannerContent}
                    {shouldScroll && (
                        <>
                            <Separator>•</Separator>
                            {bannerContent}
                        </>
                    )}
                </ScrollingText>
                <DismissButton onClick={onDismiss} aria-label="Dismiss">
                    <CloseOutlined />
                </DismissButton>
            </BannerContent>
        </BannerContainer>
    );
};

export default PasswordCompromiseBanner;
