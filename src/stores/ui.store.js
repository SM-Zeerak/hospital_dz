// Zustand store for UI state management (sidebar, modals, layout, animations, etc.)

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SIDEBAR_ANIMATIONS } from '@theme/animations';

const LAYOUT_STYLES = [
    { name: 'Default', value: 'default' },
    { name: 'Compact', value: 'compact' },
    { name: 'Comfortable', value: 'comfortable' },
];

const SIDEBAR_ANIMATION_OPTIONS = Object.keys(SIDEBAR_ANIMATIONS).map((key) => ({
    name: SIDEBAR_ANIMATIONS[key].name,
    value: key,
}));

export const useUIStore = create(
    persist(
        (set) => ({
            // Sidebar configuration
            sidebarCollapsed: false,
            setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
            toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
            
            // Layout style configuration
            layoutStyle: 'default',
            layoutStyles: LAYOUT_STYLES,
            setLayoutStyle: (style) => set({ layoutStyle: style }),
            
            // Sidebar animation configuration
            sidebarAnimation: 'slideLeft',
            sidebarAnimationOptions: SIDEBAR_ANIMATION_OPTIONS,
            setSidebarAnimation: (animation) => set({ sidebarAnimation: animation }),
        }),
        {
            name: 'ui-storage',
        }
    )
);

