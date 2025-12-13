# Hospital DZ Frontend

Production-ready React 19 + Vite + Ant Design 5 + styled-components boilerplate with domain-aware architecture.

## Features

- ⚛️ React 19 with JSX only (no TypeScript)
- ⚡ Vite for fast development
- 🎨 Ant Design 5 with styled-components
- 🔐 JWT authentication with CASL RBAC
- 📡 TanStack Query for data fetching
- 🎯 Domain-aware architecture (Owner/Tenant)
- 🛣️ React Router v7
- ✅ Zod validation
- 🎭 Styled-components with theme system

## Project Structure

```
src/
  pages/
    outside/              # Public pages
      auth/              # Login page only
      common/            # NotFound, NotAuthorized
    inside/              # Authenticated pages
      dashboard/         # Dashboard (blank, ready for widgets)
  app/                   # App shell, providers, error boundary
  layout/                # Inside/Outside layouts
  routes/                # Router configuration and guards
  context/               # React contexts (Auth, Message, Notification)
  ability/               # CASL RBAC
  services/              # API services
  stores/                # Zustand stores
  utils/                 # Utilities (http, sse, domain)
  configs/               # Configuration (env)
  theme/                 # Theme tokens
  helpers/               # Helper functions
```

## Getting Started

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
VITE_OWNER_API_URL=http://localhost:4000
VITE_TENANT_API_URL=http://localhost:4001
VITE_SSE_RETRY_MS=3000
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Test

```bash
npm test
```

## Path Aliases

All imports use path aliases (no relative paths, no extensions):

- `@app` → `src/app`
- `@modules` → `src/pages`
- `@layout` → `src/layout`
- `@routes` → `src/routes`
- `@context` → `src/context`
- `@services` → `src/services`
- `@stores` → `src/stores`
- `@utils` → `src/utils`
- `@configs` → `src/configs`
- `@theme` → `src/theme`
- `@helpers` → `src/helpers`
- `@ability` → `src/ability`
- `@assets` → `src/assets`

## Domain Detection

The app automatically detects Owner vs Tenant domains:

- **Owner domains**: `admin.*`, `owner.*`, `manage.*`
- **Tenant domains**: All other subdomains

For local development, override in browser console:
```javascript
localStorage.setItem('__domain_override', 'owner'); // or 'tenant'
```

## Adding Widgets to Dashboard

The dashboard is a blank page ready for widgets. Add components in `src/pages/inside/dashboard/index.jsx`:

```jsx
import { DashboardContainer } from './style';
import WidgetOne from './components/WidgetOne';
import WidgetTwo from './components/WidgetTwo';

const Dashboard = () => {
    return (
        <DashboardContainer>
            <WidgetOne />
            <WidgetTwo />
        </DashboardContainer>
    );
};
```

## Styling Guidelines

- ✅ Use styled-components for all containers/layouts
- ✅ Each module has `style.js` with styled wrappers
- ✅ Inline `style={{}}` only for Ant Design components
- ✅ No HTML tags (div, p, etc.) - use styled components
- ✅ Consistent form input styles defined globally

## License

MIT

