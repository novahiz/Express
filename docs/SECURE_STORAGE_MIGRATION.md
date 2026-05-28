**Secure Storage Migration**

This document tracks the migration from `AsyncStorage` to `expo-secure-store` for sensitive data.

## Security Improvement
- **Before**: Auth tokens and sensitive user data stored in unencrypted AsyncStorage
- **After**: Sensitive data encrypted and stored via `expo-secure-store`

## Files Modified
- `src/core/lib/supabase.ts`: Wrapped Supabase auth storage in SecureStore
- `src/core/store/use-auth-store.ts`: Migrated persist to SecureStore + non-sensitive AsyncStorage
- `src/core/store/use-security-store.ts`: Migrated to SecureStore for biometric settings

## Implementation
- Created `src/core/storage/secureStore.ts` helper
- Only NON-sensitive data remains in AsyncStorage (theme, UI preferences)
- Sensitive data (auth, tokens, security settings) uses SecureStore

## Testing
- [ ] Verify login/logout flow
- [ ] Verify session persistence across app restarts
- [ ] Verify biometric settings persistence
- [ ] Test on both iOS and Android
