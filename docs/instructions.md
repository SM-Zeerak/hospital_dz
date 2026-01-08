> [!IMPORTANT]
> **AI AGENT / DEVELOPER**: This file contains the initial project constraints. For the *current* architectural standards, specific patterns, and "how it works" documentation, **YOU MUST READ `docs/AI_DEVELOPMENT_GUIDE.md` first**. That file takes precedence over this one.

You are generating a **production-ready boilerplate** for **Vite + React 19 (.jsx only) + Ant Design 5 + styled-components** that talks to **Fastify Monorepo** backend via **REST**.

**Hard constraints**
- **No TypeScript**. Use **.jsx** everywhere.
- **4 spaces** indentation, no tabs.
- **Free/OSS** packages only.
- **React Router v7**.
- **Validation**: **Zod** (submit-time; map errors into AntD Form with form.setFields).
- **Data fetching/caching**: **TanStack Query** (queries + mutations, optimistic update + rollback).
- **Auth**: custom **JWT** (from backend) attached via **Axios** Authorization header.
- **RBAC**: **CASL** (@casl/ability, @casl/react).
- **Realtime**: **SSE (EventSource)**; socket.io-client may exist for future.
- **Styling**: **styled-components**.
  - No inline CSS for containers/layouts.
  - Every **module** must have **index.jsx** and **style.js** with styled wrappers.
  - Inline style={{}} only for AntD components.
- **Imports policy**: Always use **path aliases**, omit file extensions.
  - `vite.config.js` defines aliases and extensions.
  - `jsconfig.json` mirrors aliases for IntelliSense.
  - Keep both updated as new modules are added.

Add/ensure these dependencies

Given (keep versions or higher):

react, react-dom, react-router-dom@^7

antd@^5, @ant-design/icons, @ant-design/v5-patch-for-react-19

axios, lodash, dayjs, date-fns, react-markdown, rehype-raw

framer-motion, prop-types, zod

@stripe/react-stripe-js, @stripe/stripe-js

Add (required):

@tanstack/react-query

@casl/ability

@casl/react

jwt-decode

zustand

styled-components

socket.io-client # optional; keep installed for future WS

(dev) @tanstack/react-query-devtools

(dev) @tanstack/eslint-plugin-query

Install example:
npm i @tanstack/react-query @casl/ability @casl/react jwt-decode zustand styled-components socket.io-client
npm i -D @tanstack/react-query-devtools @tanstack/eslint-plugin-query

Alias + extensionless import rules (must implement)

vite.config.js

Configure resolve.alias:

@app → /src/app

@assets → /src/assets

@configs → /src/configs

@context → /src/context

@helpers → /src/helpers

@layout → /src/layout

@modules → /src/pages

@routes → /src/routes

@services → /src/services

@stores → /src/stores

@theme → /src/theme

@utils → /src/utils

Configure resolve.extensions to include: ['.jsx', '.js', '.json'].

Result: All imports MUST omit file extensions and MUST use these aliases.

jsconfig.json

Mirror aliases via compilerOptions.paths:

"@app/*": ["src/app/*"], "@assets/*": ["src/assets/*"], etc.

Ensure "baseUrl": "." so the aliases resolve in editors.

Any time a new top-level module is added under /src/modules/**, keep aliases generic (we already point @modules to /src/modules), so no per-module alias is required; however, keep paths config valid and consistent.

Enforce in code generation: Never write imports with relative dot paths for these top-level areas; always use the alias (e.g., import RoutesRoot from '@routes';, not ../../routes), and never include .jsx or .js extensions.

Project structure (create and explain responsibilities with header comments)

/public

/src

main.jsx — Vite entry; mounts <App />

main.css — global resets/tokens (minimal)

app/ (global pages, error boundaries, app shell)

App.jsx — compose providers (AntD ConfigProvider, TanStack QueryClientProvider, AntD <App>, Message/Notification providers, AuthProvider, AbilityProvider); wrap routes with Boundary

Boundary.jsx — React Error Boundary; on error show AntD Result + “Reload”; also trigger one toast and one notification via contexts

NotAuthorized.jsx — 403 page

NotFound.jsx — 404 page

Auth pages (kept here globally):

Signin.jsx, Signup.jsx, ForgotPassword.jsx, Otp.jsx, ResetPassword.jsx

Use Zod on submit; show feedback using Message/Notification contexts; no container inline CSS (wrap with styled components from module/page style.js if needed)

assets/ — static assets

configs/

env.js — exports ENV (e.g., API_URL, SSE_RETRY_MS), read from Vite env

context/

MessageProvider.jsx — wraps AntD message.useMessage(); hook useMessage() -> { showMessage(type, content, duration) }

NotificationProvider.jsx — wraps AntD notification.useNotification(); hook useNotification() -> { showNotification(type, message, description, duration, placement) }

AuthProvider.jsx — JWT in localStorage under access_token, exposes { user, token, signin, signup, signout }; uses Axios endpoints in @services/auth.service

ability/

ability.js — buildAbilityFromUser(user) with base subjects 'Order', 'Quote', 'AdminPanel', 'all' (easy to extend: 'Profile', 'Settings' later)

AbilityProvider.jsx — builds ability from AuthProvider.user and provides it

helpers/

format.js — e.g., asCurrency, pickErrorMessage

layout/ (global app shells — both must use AntD Layout and styled-components)

Inside.jsx — authenticated layout (e.g., Sider + Header + Content), wired to @stores/ui.store for collapse toggles; no inline container CSS; styled-components wrappers in layout/style.js

Outside.jsx — public layout (for auth pages / public routes), AntD Layout + styled-components wrappers

style.js — exports styled wrappers for both Inside/Outside shells (containers, grids, etc.)

modules/ (feature folders; each module MUST have index.jsx + style.js and subfolders)

auth/ (placeholder; real auth pages are under /src/app but maintain structure for future module growth)

components/, constants/, helpers/, hooks/, services/, utils/, validators/

index.jsx — module page stub (no inline container CSS)

style.js — styled-components wrappers

profile/ — same structure; provide a stub index.jsx + style.js

settings/ — same

access-manager/ — same

routes/

guards/RequireAbility.jsx — CASL guard for routes; prop can={[['read','Subject']]}; redirect to /not-authorized if blocked

index.jsx — router configuration:

Public: /sign-in, /sign-up, /forgot-password, /otp, /reset-password (use Outside layout)

Protected: /, /profile, /settings, /access-manager (use Inside layout + RequireAbility)

* → NotFound

services/

auth.service.js — login, register, sendOtp, verifyOtp, requestPasswordReset, resetPassword

stores/

ui.store.js — zustand store: { sidebarCollapsed, setSidebarCollapsed, toggleSidebar }

theme/

theme.js — tokens/shared theme for styled-components; map to AntD ConfigProvider tokens where appropriate

utils/

http.js — Axios instance with baseURL from ENV.API_URL; attaches Authorization header if token exists; withCredentials: true

sse.js — openSSE(path, {withCredentials=true}) → returns EventSource and caller will attach listeners created/updated/deleted

Behavior & wiring (acceptance criteria)

Aliases + extensions: All imports must use aliases (@app, @modules/...) and no file extensions. Ensure vite.config.js and jsconfig.json are created/updated accordingly and stay in sync as modules expand. Never generate relative dot-path imports for top-level folders.

Providers: In App.jsx, the provider order is:

ConfigProvider (AntD theme)

QueryClientProvider (TanStack Query)

AntD <App>

MessageProvider

NotificationProvider

AuthProvider

AbilityProvider

Boundary wrapping RoutesRoot

RBAC: Use RequireAbility on protected routes. Start rules:

super-admin: manage all

admin: read Order, update Order, read Quote, cannot delete Order

guest: read Order

Extend with 'Profile', 'Settings', 'AdminPanel' where needed.

Layouts:

Inside.jsx and Outside.jsx both use AntD Layout and styled-components wrappers from layout/style.js.

The Inside layout consumes @stores/ui.store for sider collapse.

No inline CSS on containers; only styled-components wrappers.

React Query: initialize QueryClient globally; use array keys (e.g., ['profile']); handle mutations with optimistic update and rollback; invalidate on settle.

SSE: openSSE('/api/.../stream') is available; when used, update react-query cache via queryClient.setQueryData (created/updated/deleted events) or invalidate keys.

Auth pages: located in /src/app; validate with Zod on submit; use Message/Notification contexts for feedback; follow import aliasing; no inline container CSS.

HTTP: Axios attaches Authorization header from localStorage.getItem('access_token') if present.

Routing:

Public → Outside layout

Protected → Inside layout + CASL guard

403 /not-authorized, 404 fallback

Add all the missing config files that are used with vite for linting and testing like eslint.

Implement end to end unit testing for each of the module; for boilerplate, just implement app run test.

Comments: Top of each file, include a 1-line responsibility header comment for maintainability.

Don’t do

Don’t use TypeScript or .tsx.

Don’t inline container styles; always use style.js with styled-components.

Don’t use GraphQL or paid realtime services.

Don't use relative deep imports for top-level dirs; always use aliases and omit extensions.

Don't use div, p or any other html tags, always use go with component approach and make styled-component, use that!

Don't create index.js export files for pages/modules - import directly from component files (e.g., import Login from '@modules/outside/auth/Login').

Don't create folder-wise style.js files for pages - use shared styles or component styles. Pages should use existing components with params, not create new styled components for each page.

After generation — keep these in sync when adding modules

When you add a new feature folder under /src/modules/**, do not create a new alias; the generic @modules alias must keep working.

Always keep vite.config.js resolve.alias and resolve.extensions intact, and jsconfig.json compilerOptions.paths mirrored.

Enforce extensionless imports across the codebase.

Deliverable: Generate the full boilerplate under the exact paths above (scaffold pages, providers, layouts, guards, stores, services, theme, utils), using aliases and extensionless imports everywhere, ready to run.

The main color for the theme is #1e40af (Dark Blue for hospital theme).

Always define states for jsx components and pages in their respective hooks.
Always use tanstack/react-query for fetching and mutations.

Always use antd Form hook for any kind of forms accross the app

Always enable responsive horizontal scroll for antd tables and any table styled in styled components or even used directly like <table>

Define a single consistance styles for input, select, dropdown, datepicker, daterange, input.textarea accross the entire app

Component Structure Guidelines:
- **ALWAYS CHECK AND REUSE EXISTING COMPONENTS** from `@components/ui` before creating new styled components
- Each component should have its style.js in the same folder
- Use style.config.js for shared style configurations and params
- Components should accept params for customization (size, variant, etc.)
- **CRITICAL**: Before creating any new styled component, check if `Container` from `@components/ui/Container` can be used with props
- Use styled-components for all styling, no inline styles for containers
- Define all params in component documentation/comments
- Keep code professional and clean with proper naming conventions
- **DO NOT duplicate functionality** - extend existing components using `styled(ExistingComponent)` pattern

Component File Structure:
```
ComponentName/
  ComponentName.jsx    # Main component file
  style.js            # Styled-components definitions
  style.config.js     # Style configuration and params
```

Component Params Pattern:
- size: 'sm' | 'default' | 'lg' (for height, fontSize, borderRadius)
- variant: 'default' | 'primary' | 'secondary' (for color schemes)
- All components should accept standard HTML props and spread them

Available Reusable Components:
- Container: maxWidth, padding, background params
- Input: size param (sm/default/lg), password support
- Button: size param (sm/default/lg), type param
- Select: size param (sm/default/lg)
- DatePicker: size param (sm/default/lg)
- DateRangePicker: size param (sm/default/lg)
- Table: size param (sm/default/lg), scrollable param

**IMPORTANT**: Before creating new styled components:
1. Check if `Container` from `@components/ui/Container` can be used with props ($display, $flexDirection, $padding, etc.)
2. Check other existing components in `@components/ui` that can be reused or extended
3. Use `styled(ExistingComponent)` pattern to extend existing components rather than creating duplicates
4. Only create new styled components when absolutely necessary and no existing component can fulfill the requirement

## Styling Guidelines - Constants and Responsive Management

**IMPORTANT**: Do NOT call colors, fonts, sizes, padding, or margin values directly from `main.css` or hardcode them in components.

### Theme Constants System

All styling values must be managed through constants:

1. **Colors**: Use `@theme/theme.js` → `theme.colors.*`
   - Never hardcode color values like `#F04A4A`, `#ffffff`, etc.
   - Always reference from theme: `theme.colors.primary`, `theme.colors.text.primary`, etc.

2. **Spacing/Padding/Margin**: Use `@theme/theme.js` → `theme.spacing.*` or `theme.padding.*`
   - Never hardcode spacing values like `20px`, `16px`, etc.
   - Use responsive constants from `responsive.spacing.*` or `responsive.padding.*` for breakpoint-specific values

3. **Font Sizes**: Use `@theme/theme.js` → `responsive.fontSize.*`
   - Never hardcode font sizes like `16px`, `24px`, etc.
   - Use responsive constants: `responsive.fontSize.title.default`, `responsive.fontSize.body.tablet`, etc.

4. **Border Radius**: Use `@theme/theme.js` → `theme.borderRadius.*`
   - Never hardcode border radius values

5. **Breakpoints**: Use `@theme/theme.js` → `theme.breakpoints.*`
   - Always use theme breakpoints for media queries

### Responsive Constants

The `responsive` object in `@theme/theme.js` provides breakpoint-aware constants:

```javascript
import { responsive } from '@theme/theme';

// Usage in styled components
const StyledComponent = styled.div`
    padding: ${responsive.padding.card.default};
    font-size: ${responsive.fontSize.title.default};
    
    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        padding: ${responsive.padding.card.tablet};
        font-size: ${responsive.fontSize.title.tablet};
    }
    
    @media (max-width: ${({ theme }) => theme.breakpoints.xs}) {
        padding: ${responsive.padding.card.mobile};
        font-size: ${responsive.fontSize.title.mobile};
    }
`;
```

### main.css Usage

`main.css` should ONLY contain:
- Global CSS resets
- CSS custom properties (CSS variables) for reference
- Ant Design overrides (border-radius, etc.)
- Table responsive styles
- Base HTML element styles

**DO NOT**:
- Reference colors, fonts, sizes, padding, margin from main.css in components
- Hardcode any styling values in components
- Use inline styles for containers/layouts

**DO**:
- Use theme constants from `@theme/theme.js`
- Use responsive constants for breakpoint-specific values
- Extend theme/responsive objects when adding new constants
- Keep all styling values centralized in theme.js for easy management

### Adding New Constants

When you need new styling constants:

1. Add to `theme` object in `@theme/theme.js` for base values
2. Add to `responsive` object for breakpoint-specific values
3. Use in styled-components via theme prop or direct import
4. Document in component comments if component-specific

Example:
```javascript
// In theme.js
export const theme = {
    // ... existing
    padding: {
        card: '20px',
        cardMobile: '16px',
        cardTablet: '18px',
    },
};

export const responsive = {
    padding: {
        card: {
            default: theme.padding.card,
            tablet: theme.padding.cardTablet,
            mobile: theme.padding.cardMobile,
        },
    },
};
```