// Permission utility functions for role and department-based access control

/**
 * Permission types available in the system
 * @typedef {('view_dashboard' | 'manage_appointments' | 'manage_patients' | 'schedule_doctors' | 'manage_doctor_fees' | 'manage_finance' | 'manage_ledger' | 'manage_employees' | 'manage_hr' | 'view_reports' | 'manage_settings' | 'all_access' | 
 * 'view_doctors' | 'add_doctors' | 'edit_doctors' | 'delete_doctors' | 
 * 'view_staff' | 'add_staff' | 'edit_staff' | 'delete_staff' | 
 * 'view_nurses' | 'add_nurses' | 'edit_nurses' | 'delete_nurses' |
 * 'view_rooms' | 'add_rooms' | 'edit_rooms' | 'delete_rooms' |
 * 'view_ipd_patients' | 'add_ipd_patients' | 'edit_ipd_patients' | 'delete_ipd_patients')} Permission
 */

/**
 * Check if user has permission with specific action level
 * @param {Permission[]} userPermissions - Array of user permissions
 * @param {string} resource - Resource name (e.g., 'doctors', 'staff', 'nurses')
 * @param {string} action - Action level ('view', 'add', 'edit', 'delete', 'manage')
 * @returns {boolean} True if user has the permission
 */
export function hasResourcePermission(userPermissions, resource, action) {
    if (!userPermissions || !Array.isArray(userPermissions)) {
        return false;
    }
    if (userPermissions.includes('all_access')) return true;
    
    // Check for manage permission (full access)
    if (userPermissions.includes(`manage_${resource}`)) return true;
    if (userPermissions.includes('manage_employees')) return true;
    
    // Check for specific action permission
    const specificPermission = `${action}_${resource}`;
    return userPermissions.includes(specificPermission);
}

/**
 * Department types
 * @typedef {('reception' | 'finance' | 'hr' | 'administration' | 'it' | 'medical_records' | string)} Department
 */

/**
 * Permission presets based on department
 */
export const departmentPermissions = {
    // OPD/Reception - Can manage appointments and patients
    reception: [
        'view_dashboard',
        'manage_appointments',
        'manage_patients',
        'schedule_doctors',
    ],

    // Finance - Can manage doctor fees and financial data
    finance: [
        'view_dashboard',
        'manage_doctor_fees',
        'manage_finance',
        'manage_ledger',
        'view_reports',
    ],

    // HR - Can manage employees and HR functions
    hr: [
        'view_dashboard',
        'manage_employees',
        'manage_hr',
        'view_reports',
    ],

    // Administration - Full access to all features
    administration: [
        'all_access',
        'view_dashboard',
        'manage_appointments',
        'manage_patients',
        'schedule_doctors',
        'manage_doctor_fees',
        'manage_finance',
        'manage_ledger',
        'manage_employees',
        'manage_hr',
        'view_reports',
        'manage_settings',
    ],

    // IT - Technical and settings access
    it: [
        'view_dashboard',
        'manage_settings',
        'view_reports',
    ],

    // Medical Records - View and manage patient data
    medical_records: [
        'view_dashboard',
        'manage_patients',
        'view_reports',
    ],

    // Default for other staff
    default: [
        'view_dashboard',
    ],
};

/**
 * Get default permissions for a department
 * @param {Department} department - The department name
 * @returns {Permission[]} Array of permissions
 */
export function getDefaultPermissions(department) {
    return departmentPermissions[department] || departmentPermissions.default;
}

/**
 * Check if user has a specific permission
 * @param {Permission[]} userPermissions - Array of user permissions
 * @param {Permission} requiredPermission - The permission to check
 * @returns {boolean} True if user has the permission
 */
export function hasPermission(userPermissions, requiredPermission) {
    if (!userPermissions || !Array.isArray(userPermissions)) {
        return false;
    }
    if (userPermissions.includes('all_access')) return true;
    return userPermissions.includes(requiredPermission);
}

/**
 * Check if user has any of the required permissions
 * @param {Permission[]} userPermissions - Array of user permissions
 * @param {Permission[]} requiredPermissions - Array of required permissions (OR logic)
 * @returns {boolean} True if user has at least one of the required permissions
 */
export function hasAnyPermission(userPermissions, requiredPermissions) {
    if (!userPermissions || !Array.isArray(userPermissions)) {
        return false;
    }
    if (userPermissions.includes('all_access')) return true;
    return requiredPermissions.some((permission) => userPermissions.includes(permission));
}

/**
 * Check if user has all of the required permissions
 * @param {Permission[]} userPermissions - Array of user permissions
 * @param {Permission[]} requiredPermissions - Array of required permissions (AND logic)
 * @returns {boolean} True if user has all of the required permissions
 */
export function hasAllPermissions(userPermissions, requiredPermissions) {
    if (!userPermissions || !Array.isArray(userPermissions)) {
        return false;
    }
    if (userPermissions.includes('all_access')) return true;
    return requiredPermissions.every((permission) => userPermissions.includes(permission));
}

