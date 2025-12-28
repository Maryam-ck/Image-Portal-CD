# Supabase Auth Integration (Optional)

Your app currently uses a **simple shared password approach** which is perfect for your use case where multiple people need access to the same catalogue with one password.

However, if you later want to add **individual user accounts** with Supabase Auth, here's how:

---

## Why Keep Simple Auth?

For your use case:
- Under 20 daily users
- Everyone sees the same content
- No need for individual permissions or user profiles
- Simple shared password is faster and easier to manage

**Current setup is recommended.** But if you need Supabase Auth in the future, follow the steps below.

---

## Migrating to Supabase Auth (Future Option)

### Step 1: Enable Email Auth in Supabase

1. Go to your Supabase dashboard
2. Navigate to **Authentication** → **Providers**
3. Enable **Email** provider
4. Disable email confirmations if you want instant access (Settings → Authentication → Email Auth → Disable "Enable email confirmations")

### Step 2: Create Admin Users Table (Optional)

If you want to restrict who can create accounts:

```sql
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Only allow users in this table to access the app
CREATE POLICY "Restrict to admin users" ON products
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = auth.jwt() ->> 'email'
    )
  );
```

### Step 3: Update Login Page

Replace the simple password check with Supabase Auth:

```tsx
// app/login/page.tsx
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
    } else {
      router.push("/")
      router.refresh()
    }
  }

  // Rest of component...
}
```

### Step 4: Update Middleware

```ts
// proxy.ts
import { createServerClient } from "@supabase/ssr"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  let response = NextResponse.next()

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          request.cookies.set(name, value)
        )
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        )
      },
    },
  })

  const { data } = await supabase.auth.getUser()

  if (!data.user && request.nextUrl.pathname !== "/login") {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return response
}
```

---

## Recommendation

**Stick with the current simple password approach** for now. It's faster, simpler, and perfect for your needs. Only migrate to Supabase Auth if you need:
- Individual user accounts
- Different permission levels
- User activity tracking
- Password reset flows

The current setup is production-ready and secure for your use case.
