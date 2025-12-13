// Domain detection utilities for Owner/Tenant architecture

const detectDomain = () => {
    const override = localStorage.getItem('__domain_override');
    if (override) {
        return override === 'owner' ? 'owner' : 'tenant';
    }

    const hostname = window.location.hostname;
    if (hostname.startsWith('admin.') || hostname.startsWith('owner.') || hostname.startsWith('manage.')) {
        return 'owner';
    }
    return 'tenant';
};

export const isOwnerDomain = () => detectDomain() === 'owner';
export const isTenantDomain = () => detectDomain() === 'tenant';

export const setDomainOverride = (domain) => {
    if (domain === null || domain === undefined) {
        localStorage.removeItem('__domain_override');
    } else {
        localStorage.setItem('__domain_override', domain);
    }
};

export { detectDomain };

