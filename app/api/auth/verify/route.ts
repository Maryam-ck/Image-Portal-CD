import { NextResponse } from "next/server"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

export async function GET() {
  try {
    const cookieStore = await cookies()
    // <CHANGE> Looking for user-id instead of user-email
    const userId = cookieStore.get("user-id")?.value

    if (!userId) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    const supabase = await getSupabaseServerClient()

    // <CHANGE> Query portal_users table by id
    const { data: user, error } = await supabase
      .from("portal_users")
      .select("id, username, is_active")
      .eq("id", userId)
      .single()

    if (error || !user) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    if (!user.is_active) {
      return NextResponse.json({ authenticated: false, reason: "Access revoked" }, { status: 403 })
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        username: user.username,
      },
    })
  } catch (error) {
    console.error("[v0] Verification error:", error)
    return NextResponse.json({ authenticated: false }, { status: 500 })
  }
}
