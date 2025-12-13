# Frontend Module Structure

## Overview

The frontend follows a domain-aware architecture that separates Owner and Tenant modules, with clear separation between public (outside) and authenticated (inside) pages.

## Directory Structure

```
src/
  pages/
    outside/              # Public pages (no authentication required)
      auth/              # Authentication pages
        Signin.jsx
        Signup.jsx
        ForgotPassword.jsx
        Otp.jsx
        ResetPassword.jsx
        style.js
        index.js
      common/            # Common public pages
        NotFound.jsx
        NotAuthorized.jsx
        index.js
    inside/              # Authenticated pages
    

        index.js
        README.md
        # Future modules:
        # - dashboard/
        # - leads/
        # - quotes/
        # - orders/
        # - dispatch/
        # - carriers/
        # - invoices/
        # - payments/
        # - marketing/
        # - calendar/
        # - notifications/
        # - files/
        # - search/
        # - knowledge-base/
        # - ai-pricing/
        # - users/
        # - departments/
        # - roles/
        # - permissions/
        # - admin-sync/
```

## Domain Detection

The system automatically detects whether it's running on an Owner or Tenant domain:

- **Owner domains**: `admin.*`, `owner.*`, `manage.*`
- **Tenant domains**: All other subdomains or custom domains

Domain detection is handled by `src/utils/domain.js`:

```javascript
import { detectDomain, isOwnerDomain, isTenantDomain } from '@utils/domain';

const domain = detectDomain(); // 'owner' | 'tenant'
```

## API Endpoint Configuration

API endpoints are automatically configured based on the detected domain via `src/configs/env.js`:

```javascript
import { ENV } from '@configs/env';

// Current domain-aware API URL
ENV.API_URL  // Automatically points to owner or tenant API

// Specific API URLs
ENV.OWNER_API_URL  // Owner API base URL
ENV.TENANT_API_URL // Tenant API base URL

// Domain flags
ENV.IS_OWNER  // true if owner domain
ENV.IS_TENANT // true if tenant domain
ENV.DOMAIN    // 'owner' | 'tenant'
```

### Environment Variables

```env
# Owner API URL
VITE_OWNER_API_URL=http://localhost:4000

# Tenant API URL  
VITE_TENANT_API_URL=http://localhost:4001
```

## Module Structure Pattern

Each module should follow this structure:

```
module-name/
  index.jsx          # Main page component
  style.js           # Styled components for this module
  components/        # Module-specific components
    Component1.jsx
    Component2.jsx
  hooks/             # Custom hooks
    useModuleData.js
    useModuleActions.js
  services/          # API services
    module.service.js
  utils/             # Utility functions
    helpers.js
  constants/         # Constants
    index.js
  validators/        # Zod schemas (if needed)
    schema.js
```

## Routing

Routes are defined in `src/routes/index.jsx`:

- **Outside routes**: Use `Outside` layout, no authentication required
- **Inside routes**: Use `Inside` layout, require authentication and ability checks

### Example Route Structure

```javascript
// Outside route
{
  path: '/sign-in',
  element: (
    <Outside>
      <Signin />
    </Outside>
  )
}

// Inside route (Owner)
{
  path: '/owner/tenants',
  element: (
    <RequireAuth>
      <Inside>
        <RequireAbility can={[['read', 'Tenants']]}>
          <Tenants />
        </RequireAbility>
      </Inside>
    </RequireAuth>
  )
}

// Inside route (Tenant)
{
  path: '/leads',
  element: (
    <RequireAuth>
      <Inside>
        <RequireAbility can={[['read', 'Leads']]}>
          <Leads />
        </RequireAbility>
      </Inside>
    </RequireAuth>
  )
}
```

## Development Override

For local development, you can override the domain detection:

```javascript
import { setDomainOverride } from '@utils/domain';

// Set to owner
setDomainOverride('owner');

// Set to tenant
setDomainOverride('tenant');

// Clear override
setDomainOverride(null);
```

This is stored in `localStorage` as `__domain_override`.

## Best Practices

1. **Always use domain-aware API endpoints**: Use `ENV.API_URL` instead of hardcoded URLs
2. **Separate concerns**: Owner modules in `inside/owner/`, Tenant modules in `inside/tenant/`
3. **Shared components**: Place truly shared components in a common location (e.g., `src/components/`)
4. **Module isolation**: Each module should be self-contained with its own styles, hooks, and services
5. **Type safety**: Use Zod schemas for validation in forms and API responses
6. **Error handling**: Use the centralized error handling from `ENV` error structure

## Migration Notes

- Old auth pages in `src/app/pages/` have been moved to `src/modules/outside/auth/`
- Old modules in `src/modules/` (profile, settings, access-manager) should be moved to appropriate `inside/owner/` or `inside/tenant/` directories
- Update all imports to use the new module paths

