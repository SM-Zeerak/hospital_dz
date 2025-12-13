// Theme store for managing theme colors and preferences

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const THEME_COLORS = [
    { name: 'Blue', value: '#1e40af' },
    { name: 'Light Blue', value: '#3b82f6' },
    { name: 'Indigo', value: '#6366f1' },
    { name: 'Green', value: '#52c41a' },
    { name: 'Purple', value: '#722ed1' },
    { name: 'Orange', value: '#fa8c16' },
    { name: 'Cyan', value: '#13c2c2' },
    { name: 'Pink', value: '#eb2f96' },
    { name: 'Magenta', value: '#f759ab' },
    { name: 'Volcano', value: '#fa541c' },
    { name: 'Gold', value: '#faad14' },
    { name: 'Lime', value: '#a0d911' },
    { name: 'Geek Blue', value: '#2f54eb' },
    { name: 'Teal', value: '#00897b' },
    { name: 'Amber', value: '#ffc107' },
    { name: 'Deep Orange', value: '#ff5722' },
    { name: 'Red', value: '#F04A4A' },
];

export const useThemeStore = create(
    persist(
        (set) => ({
            primaryColor: '#1e40af',
            themeColors: THEME_COLORS,
            setPrimaryColor: (color) => set({ primaryColor: color }),
        }),
        {
            name: 'theme-storage',
        }
    )
);

