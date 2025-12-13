# Configuration Instructions

This document explains how to add and manage user configuration options in the application.

## Overview

User preferences are stored in Zustand stores with persistence middleware, allowing settings to be saved across sessions. All configuration options should be:

1. Stored in appropriate Zustand stores
2. Persisted to localStorage
3. Accessible throughout the app via hooks
4. Reflected in the UI immediately

## Current Configuration Options

### 1. Sidebar Collapse State
**Store**: `src/stores/ui.store.js`
**Property**: `sidebarCollapsed` (boolean)
**Default**: `false`
**Usage**:
```javascript
import { useUIStore } from '@stores/ui.store';

const { sidebarCollapsed, setSidebarCollapsed, toggleSidebar } = useUIStore();
```

### 2. Theme Color
**Store**: `src/stores/theme.store.js`
**Property**: `primaryColor` (string - hex color)
**Default**: `#F04A4A`
**Usage**:
```javascript
import { useThemeStore } from '@stores/theme.store';

const { primaryColor, setPrimaryColor, themeColors } = useThemeStore();
```

### 3. Layout Style
**Store**: `src/stores/ui.store.js`
**Property**: `layoutStyle` (string)
**Default**: `'default'`
**Available Options**: `'default'`, `'compact'`, `'comfortable'`
**Usage**:
```javascript
import { useUIStore } from '@stores/ui.store';

const { layoutStyle, setLayoutStyle } = useUIStore();
```

### 4. Sidebar Animation
**Store**: `src/stores/ui.store.js`
**Property**: `sidebarAnimation` (string)
**Default**: `'slideLeft'`
**Available Options**: `'fade'`, `'slideLeft'`, `'slideRight'`, `'scale'`, `'zoom'`, `'bounce'`
**Usage**:
```javascript
import { useUIStore } from '@stores/ui.store';

const { sidebarAnimation, setSidebarAnimation, sidebarAnimationOptions } = useUIStore();
```

**Animation Types**:
- **Fade**: Smooth fade in/out effect
- **Slide Left**: Slides in from left, slides out to left
- **Slide Right**: Slides in from right, slides out to right
- **Scale**: Scales up/down with fade
- **Zoom**: Zoom in/out effect
- **Bounce**: Bouncy entrance/exit animation

## Adding New Configuration Options

### Step 1: Identify the Store

Choose the appropriate store based on the configuration type:
- **UI Store** (`src/stores/ui.store.js`): For UI-related preferences (sidebar, layout, spacing, etc.)
- **Theme Store** (`src/stores/theme.store.js`): For theme-related preferences (colors, fonts, etc.)

### Step 2: Add to Store

Add the new property with a default value:

```javascript
export const useUIStore = create(
    persist(
        (set) => ({
            // Existing properties...
            newConfigOption: 'defaultValue',
            setNewConfigOption: (value) => set({ newConfigOption: value }),
        }),
        {
            name: 'ui-storage', // or 'theme-storage'
        }
    )
);
```

### Step 3: Use in Components

Import and use the hook in your components:

```javascript
import { useUIStore } from '@stores/ui.store';

const MyComponent = () => {
    const { newConfigOption, setNewConfigOption } = useUIStore();
    
    return (
        <div>
            <button onClick={() => setNewConfigOption('newValue')}>
                Change Config
            </button>
        </div>
    );
};
```

### Step 4: Apply Configuration

Apply the configuration where needed:

```javascript
// In styled components
const StyledComponent = styled.div`
    property: ${({ $configValue }) => $configValue || 'default'};
`;

// In regular components
<Component style={{ property: configValue }} />
```

## Configuration UI Components

### Theme Color Picker
Located in: `src/layout/Inside.jsx`
- Shows available theme colors
- Updates primary color on selection
- Persists selection automatically

### Layout Style Selector
Located in: `src/layout/Inside.jsx` (Theme popover)
- Shows available layout styles
- Updates layout style on selection
- Persists selection automatically

### Sidebar Animation Selector
Located in: `src/layout/Inside.jsx` (Theme popover)
- Shows available animation types
- Updates sidebar animation on selection
- Persists selection automatically
- Animations are applied when sidebar expands/collapses

### Sidebar Toggle
Located in: `src/layout/Inside.jsx` (Header)
- Icon button in header (menu/X icon)
- Toggles sidebar collapse state
- Smooth rotation animation on icon
- Persists state automatically

## Theme Colors

Theme colors are defined in `src/stores/theme.store.js` and should include:
- Primary color (main brand color)
- Secondary colors (for accents)
- Semantic colors (success, warning, error, info)

All theme colors automatically reflect throughout the app via:
- Ant Design ConfigProvider
- Styled-components ThemeProvider
- CSS custom properties (if needed)

## Global Animations

Animations are defined in `src/theme/animations.js` and include:

### Available Animation Types
- **Fade**: `fadeIn`, `fadeOut`
- **Slide**: `slideInLeft`, `slideOutLeft`, `slideInRight`, `slideOutRight`, `slideInUp`, `slideOutDown`
- **Scale**: `scaleIn`, `scaleOut`
- **Rotate**: `rotateIn`, `rotateOut`
- **Zoom**: `zoomIn`, `zoomOut`
- **Bounce**: `bounceIn`, `bounceOut`

### Animation Easing Functions
- `ease`, `easeIn`, `easeOut`, `easeInOut`
- `linear`
- `cubicBezier` (default: cubic-bezier(0.4, 0, 0.2, 1))
- `cubicBezierSmooth` (cubic-bezier(0.25, 0.46, 0.45, 0.94))

### Using Animations

```javascript
import { fadeIn, slideInLeft, SIDEBAR_ANIMATIONS } from '@theme/animations';
import styled, { css } from 'styled-components';

// Direct keyframe usage
const AnimatedDiv = styled.div`
    animation: ${fadeIn} 0.3s ease-in-out;
`;

// Using animation presets
const Sidebar = styled.div`
    ${({ $animationType, collapsed }) => {
        const animation = SIDEBAR_ANIMATIONS[$animationType];
        const keyframe = collapsed ? animation.exit : animation.enter;
        return css`
            animation: ${keyframe} ${animation.duration} cubic-bezier(0.4, 0, 0.2, 1);
        `;
    }}
`;
```

## Best Practices

1. **Always provide defaults**: Every configuration option should have a sensible default value
2. **Use TypeScript-like naming**: Use descriptive names that indicate the type (e.g., `sidebarCollapsed` for boolean)
3. **Persist important settings**: Use Zustand's `persist` middleware for settings that should survive page refreshes
4. **Update UI immediately**: Changes should reflect in the UI without requiring a page refresh
5. **Document new options**: Update this file when adding new configuration options
6. **Group related options**: Keep related configuration options in the same store

## Example: Adding a New Configuration

Let's say we want to add a "dark mode" toggle:

### 1. Add to Theme Store

```javascript
// src/stores/theme.store.js
export const useThemeStore = create(
    persist(
        (set) => ({
            // ... existing properties
            darkMode: false,
            setDarkMode: (enabled) => set({ darkMode: enabled }),
        }),
        {
            name: 'theme-storage',
        }
    )
);
```

### 2. Use in App Component

```javascript
// src/app/App.jsx
const AppContent = () => {
    const { darkMode } = useThemeStore();
    const theme = darkMode ? darkTheme : lightTheme;
    
    return (
        <ThemeProvider theme={theme}>
            {/* ... */}
        </ThemeProvider>
    );
};
```

### 3. Add Toggle UI

```javascript
// In settings or header
const { darkMode, setDarkMode } = useThemeStore();

<Switch checked={darkMode} onChange={setDarkMode} />
```

## Future Configuration Options to Consider

- Language/Locale selection
- Date/Time format preferences
- Notification preferences
- Dashboard widget preferences
- Table pagination size
- Default view preferences (list/grid)
- Animation preferences
- Font size preferences

