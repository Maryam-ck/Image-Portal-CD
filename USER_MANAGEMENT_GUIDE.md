# User Management & Kill Switch Guide

## Overview

Your catalogue now supports multiple users with individual credentials and instant access revocation (the "kill switch"). This guide explains how to manage users and control access.

## Default Users

Three test users are created by default (all with password `portal2025`):
- `admin@example.com`
- `customer1@example.com`
- `customer2@example.com`

## Adding New Users

### Method 1: Supabase Dashboard (Recommended)

1. Go to your Supabase Dashboard
2. Navigate to **Table Editor** → **catalogue_users**
3. Click **Insert row**
4. Fill in:
   - **email**: User's email address
   - **password_hash**: Generate at [bcrypt-generator.com](https://bcrypt-generator.com/) (10 rounds)
   - **full_name**: User's full name
   - **is_active**: `true`
5. Click **Save**

### Method 2: SQL Query

Run this in the SQL Editor (replace values):

```sql
INSERT INTO catalogue_users (email, password_hash, full_name, is_active)
VALUES 
  ('newuser@example.com', '$2a$10$YOUR_BCRYPT_HASH_HERE', 'John Doe', true);
```

## The Kill Switch: Revoking Access

### Instant Revocation

To immediately block a user from accessing the catalogue:

1. Go to **Table Editor** → **catalogue_users**
2. Find the user you want to revoke
3. Change their `is_active` column from `true` to `false`
4. Click **Save**

**What happens:**
- The user is immediately logged out on their next page load
- They cannot log back in
- They see: "Your access has been revoked. Please contact support."

### Restoring Access

1. Go to **Table Editor** → **catalogue_users**
2. Find the user
3. Change `is_active` from `false` to `true`
4. Click **Save**
5. User can now log in again

## Security Features

### Password Security
- Passwords are hashed using bcrypt (never stored in plain text)
- Use bcrypt-generator.com to create secure hashes

### Session Security
- Sessions last 24 hours
- Stored in secure HTTP cookies
- User status (is_active) is checked on every page load

### Real-time Verification
- The middleware checks user status on every request
- Changes to `is_active` take effect within seconds
- No need to restart the server

## Monitoring Users

### Check Last Login
View the `last_login` column in the `catalogue_users` table to see when users last accessed the portal.

### Active Users Query
To see all currently active users:

```sql
SELECT email, full_name, last_login, is_active
FROM catalogue_users
WHERE is_active = true
ORDER BY last_login DESC;
```

### Inactive Users Query
To see all revoked users:

```sql
SELECT email, full_name, last_login, is_active
FROM catalogue_users
WHERE is_active = false;
```

## Best Practices

1. **Use Strong Passwords**: Generate complex bcrypt hashes for all users
2. **Document Revocations**: Keep notes on why access was revoked
3. **Regular Audits**: Review the `catalogue_users` table periodically
4. **Monitor Last Login**: Track inactive accounts

## Troubleshooting

### User Can't Log In
- Check `is_active` is set to `true`
- Verify email is correct (case-sensitive)
- Confirm password_hash matches their password

### Kill Switch Not Working
- Verify middleware is running (`proxy.ts` or `middleware.ts`)
- Check Supabase connection (env vars correct)
- Clear browser cookies and try again

### User Still Logged In After Revocation
- User will be logged out on next page refresh/navigation
- Can be instant if they click any link in the app
- They won't be able to perform any actions
