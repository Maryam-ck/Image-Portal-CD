import { NextResponse } from "next/server"
import { getSupabaseServerClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { password } = await request.json()

    console.log("[v0] Login attempt - Password length:", password?.length)

    if (!password) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 })
    }

    const supabase = await getSupabaseServerClient()

    const { count, error: countError } = await supabase.from("portal_users").select("*", { count: "exact", head: true })

    console.log("[v0] Total rows visible to client (RLS check):", count)
    console.log("[v0] RLS/Table error:", countError)

    const { data: rawUsers, error: rawError } = await supabase
      .from("portal_users")
      .select("id, username, password, is_active")
      .eq("password", password)

    console.log("[v0] Match without is_active check:", rawUsers)
    console.log("[v0] Query error:", rawError)

    const { data: allUsers, error: allUsersError } = await supabase
      .from("portal_users")
      .select("id, username, password, is_active")

    console.log("[v0] All users in database:", allUsers)
    console.log("[v0] Database query error:", allUsersError)
    console.log("[v0] Attempting password match for:", password)

    const { data: users, error: fetchError } = await supabase
      .from("portal_users")
      .select("id, username, password, is_active")
      .eq("password", password)
      .eq("is_active", true)
      .limit(1)

    console.log("[v0] Matched users:", users)
    console.log("[v0] Fetch error:", fetchError)

    if (fetchError || !users || users.length === 0) {
      return NextResponse.json({ error: "Invalid password or access revoked" }, { status: 401 })
    }

    const user = users[0]

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
      },
    })

    response.cookies.set("auth-token", "true", {
      path: "/",
      maxAge: 86400,
      sameSite: "strict",
      httpOnly: true,
    })

    response.cookies.set("user-id", user.id, {
      path: "/",
      maxAge: 86400,
      sameSite: "strict",
      httpOnly: true,
    })

    console.log("[v0] Login successful for user:", user.username)

    return response
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
