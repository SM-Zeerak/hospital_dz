# Firestore Security Rules

## Overview

These security rules provide secure access control for the Firestore database, ensuring that users can only access and modify their own data.

## Rules Explanation

### Users Collection (`/users/{userId}`)

**Read Access:**
- Users can only read their own user document
- Requires authentication (`request.auth != null`)
- User ID must match the document ID (`request.auth.uid == userId`)

**Create Access:**
- Users can only create their own user document
- Requires authentication
- Data must pass validation (`isValidUserData()`)
- Ensures all required fields are present with correct types

**Update Access:**
- Users can only update their own user document
- Requires authentication
- Data must pass validation
- Prevents changing `email` and `createdAt` fields (immutable fields)
- Allows updating: `displayName`, `lastDeviceId`, `lastTokenRefresh`, `lastActiveAt`, `updatedAt`

**Delete Access:**
- Users can delete their own user document
- Requires authentication

### Data Validation

The `isValidUserData()` function ensures:
- Required fields: `email`, `lastDeviceId`, `lastTokenRefresh`, `lastActiveAt`, `updatedAt`
- Optional fields: `displayName`, `createdAt`
- Type validation for all fields
- Email must be a string
- Timestamps must be timestamp type
- Display name must be a string (if present)

### Default Deny

All other collections and documents are denied by default for maximum security.

## Deployment

To deploy these rules to Firebase:

```bash
firebase deploy --only firestore:rules
```

Or use the Firebase Console:
1. Go to Firebase Console
2. Select your project
3. Navigate to Firestore Database
4. Go to the "Rules" tab
5. Paste the rules
6. Click "Publish"

## Testing

You can test these rules using the Firebase Console Rules Playground or by writing unit tests.

## Security Best Practices

1. **Authentication Required**: All operations require authentication
2. **User Isolation**: Users can only access their own data
3. **Data Validation**: All writes are validated for structure and types
4. **Immutable Fields**: Critical fields like `email` and `createdAt` cannot be changed
5. **Default Deny**: Everything is denied by default unless explicitly allowed

