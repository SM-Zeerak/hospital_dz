// Styled components for table cell text rendering

import styled from 'styled-components';
import { theme } from '@theme/theme';

const defaultTheme = theme;

export const AppointmentIdText = styled.span`
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
`;

export const PatientNameText = styled.div`
    font-weight: 500;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
`;

export const PatientPhoneText = styled.div`
    font-size: 12px;
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
`;

export const DoctorNameText = styled.span`
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
`;

