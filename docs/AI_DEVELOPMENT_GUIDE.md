# AI Development Guide & Architecture Documentation

> **Role**: You are an expert React developer working on the `hospital_dz` project.
> **Goal**: Maintain code consistency, strictly follow the established architecture, and ensure high-quality, production-ready code.

This document serves as the **SINGLE SOURCE OF TRUTH** for the project's architecture, patterns, and development workflow. All future code must adhere to these standards.

---

## 1. Technology Stack

- **Framework**: [Vite](https://vitejs.dev/) + [React 19](https://react.dev/)
- **Language**: JavaScript (`.jsx` only) - **NO TypeScript**
- **UI Library**: [Ant Design 5](https://ant.design/)
- **Styling**: [Styled Components](https://styled-components.com/) (CSS-in-JS)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) (Global UI state), [TanStack Query](https://tanstack.com/query/latest) (Server state)
- **Routing**: [React Router v6/v7](https://reactrouter.com/)
- **Auth & Security**: JWT (Axios interceptors), [CASL](https://casl.js.org/) (RBAC)
- **Backend Communication**: Axios (REST), Firebase (as seen in services)
- **Utilities**: Lodash, Day.js/Date-fns

---

## 2. Project Structure & Aliases

The project uses strict path aliases. **NEVER use relative paths** (e.g., `../../components`) for top-level directories.

| Alias | Path | Purpose |
| :--- | :--- | :--- |
| `@app` | `/src/app` | Global app setup, providers, main shell |
| `@assets` | `/src/assets` | Static images, icons, fonts |
| `@configs` | `/src/configs` | Env vars, app constants |
| `@context` | `/src/context` | React Context providers (Auth, Message, etc.) |
| `@helpers` | `/src/helpers` | Pure utility functions (formatting, math) |
| `@layout` | `/src/layout` | App layouts (Inside, Outside) |
| `@modules` | `/src/pages` | **FEATURE PAGES** (Note: mapped to `src/pages`) |
| `@routes` | `/src/routes` | Route definitions and guards |
| `@services` | `/src/services` | API calls, Firebase interaction |
| `@stores` | `/src/stores` | Global Zustand stores |
| `@theme` | `/src/theme` | Styled-components theme & tokens |
| `@utils` | `/src/utils` | Technical utilities (Axios instance, SSE) |
| `@components`| `/src/components`| Reusable UI components |
| `@hooks` | `/src/hooks` | Custom React hooks |

---

## 3. Core Architecture Patterns

### 3.1. Routing & Layouts
The app is split into two main layouts:
1.  **Outside Layout** (`@layout/Outside`): Public pages (Login, Signup).
2.  **Inside Layout** (`@layout/Inside`): Authenticated app shell (Sidebar, Header). 
    -   Controlled by `@stores/ui.store`.
    -   Protected by `@routes/guards/RequireAbility`.

### 3.2. Styling Strategy
**Strict Rule**: NO inline styles for layout/containers. NO generic CSS files for components.
-   **Method**: Every component/page MUST have a `style.js` file exporting styled components.
-   **Theme**: Use values from `@theme/theme.js`.
    ```javascript
    // good
    import styled from 'styled-components';
    import { theme } from '@theme/theme';
    
    export const Wrapper = styled.div`
        background-color: ${theme.colors.background.light};
        padding: ${theme.padding.card};
    `;
    ```
-   **Ant Design**: Overrides are handled in `App.jsx` via `ConfigProvider` or in strictly controlled global CSS.

### 3.3. Component Structure
Every feature (page) or component follows this structure:
```text
MyFeature/
├── MyFeature.jsx      # Logic & View
├── style.js           # Styled Components
└── index.js           # (Optional) Export
```

### 3.4. Data Fetching (TanStack Query)
-   **Queries**: Use `useQuery` for fetching. Keys must be arrays: `['users', 'list', filters]`.
-   **Mutations**: Use `useMutation` for actions.
-   **Optimistic Updates**: Implement where possible.
-   **Invalidation**: Always invalidate queries on successful mutation.

### 3.5. State Management
-   **Server State**: TanStack Query (preferred).
-   **Global UI State**: Zustand (e.g., `useUIStore`, `useThemeStore`).
-   **Local State**: `useState` / `useReducer`.

---

## 4. Coding Standards

### 4.1. Visual & UI
-   **Responsive**: Always check `responsive` object in `@theme/theme.js`.
-   **Tables**: Ensure AntD tables have `scroll={{ x: 'max-content' }}` for responsiveness.
-   **Headings**: Use consistent typography from the theme.
-   **Feedback**: Use `useMessage()` and `useNotification()` from context, NOT raw AntD static methods.

### 4.2. Code Quality
-   **Imports**: Group imports: React -> 3rd Party -> Local Aliases.
-   **Exports**: Named exports preferred for components.
-   **Comments**: Top-level file comment explaining responsibility.

### 4.3. Authentication
-   Token is stored in `localStorage` (`access_token`).
-   `@utils/http.js` automatically attaches the token.
-   `AuthProvider` exposes `user` and `ability`.

---

## 5. Workflow: Adding a New Feature

1.  **Create Directory**: Under `src/pages/inside/[FeatureName]`.
2.  **Create Files**: `index.jsx` (main view), `style.js` (styles).
3.  **Define Route**: Add to `@routes/index.jsx` wrapped in `RequireAbility`.
4.  **Add Service**: Create `@services/[feature].service.js` for API calls.
5.  **Add Menu**: Update sidebar configuration (if applicable).

---

## 6. Workflow: Adding a Service

1.  Create file in `src/services/`.
2.  Import `http` from `@utils/http` or Firebase methods.
3.  Export async functions.
4.  Handle errors gracefully (though global boundary catches crashes).

---

## 7. Important Constraints (DO NOT BREAK)

-   **NO TypeScript**: Do not add `.ts` or `.tsx` files.
-   **NO Relative Paths**: For importing standard modules.
-   **NO Inline CSS**: For structural layout or responsive design.
-   **NO Class Components**: Use Functional Components + Hooks.

---

**Use this guide as the primary instruction set for all coding tasks.**
