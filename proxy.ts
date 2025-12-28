import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function proxy(request: NextRequest) {
  const authToken = request.cookies.get("auth-token")
  const userId = request.cookies.get("user-id")
  const { pathname } = request.nextUrl

  // Public routes
  if (pathname === "/login") {
    if (authToken) {
      return NextResponse.redirect(new URL("/", request.url))
    }
    return NextResponse.next()
  }

  // Protected routes - require authentication
  if (!authToken || !userId) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // This runs on every protected page load to check is_active status
  try {
    const verifyResponse = await fetch(new URL("/api/auth/verify", request.url).toString(), {
      headers: {
        Cookie: `user-id=${userId.value}`,
      },
    })

    if (!verifyResponse.ok) {
      // User is no longer active or doesn't exist - log them out
      const response = NextResponse.redirect(new URL("/login", request.url))
      response.cookies.set("auth-token", "", { maxAge: 0 })
      response.cookies.set("user-id", "", { maxAge: 0 })
      return response
    }
  } catch (error) {
    console.error("[v0] Auth verification failed:", error)
    // On error, redirect to login for safety
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
