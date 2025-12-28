import { getSupabaseBrowserClient } from "./client"
import { type Product, type ProductView, toProductView } from "./types"

export async function fetchAllProducts(): Promise<ProductView[]> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase.from("products").select("*").order("name_description", { ascending: true })

  if (error) {
    console.error("[v0] Error fetching products:", error)
    throw new Error("Failed to fetch products from database")
  }

  return (data as Product[]).map(toProductView)
}

export async function searchProducts(
  searchTerm: string,
  category?: string,
  subcategory?: string,
): Promise<ProductView[]> {
  const supabase = getSupabaseBrowserClient()

  let query = supabase.from("products").select("*")

  // Apply category filter
  if (category && category !== "all") {
    query = query.eq("category", category)
  }

  if (subcategory && subcategory !== "all") {
    query = query.eq("subcategory", subcategory)
  }

  // Apply search filter (search across multiple columns)
  if (searchTerm) {
    query = query.or(
      `name_description.ilike.%${searchTerm}%,code_cm.ilike.%${searchTerm}%,unit_barcode.ilike.%${searchTerm}%,outer_box_barcode.ilike.%${searchTerm}%`,
    )
  }

  query = query.order("name_description", { ascending: true })

  const { data, error } = await query

  if (error) {
    console.error("[v0] Error searching products:", error)
    throw new Error("Failed to search products")
  }

  return (data as Product[]).map(toProductView)
}

export async function fetchCategories(): Promise<string[]> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase.from("products").select("category").order("category", { ascending: true })

  if (error) {
    console.error("[v0] Error fetching categories:", error)
    return []
  }

  // Get unique categories
  const categories = Array.from(new Set(data.map((item: { category: string }) => item.category).filter(Boolean)))

  return categories
}

export async function fetchSubcategories(category: string): Promise<string[]> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase
    .from("products")
    .select("subcategory")
    .eq("category", category)
    .order("subcategory", { ascending: true })

  if (error) {
    console.error("[v0] Error fetching subcategories:", error)
    return []
  }

  // Get unique subcategories
  const subcategories = Array.from(
    new Set(data.map((item: { subcategory: string }) => item.subcategory).filter(Boolean)),
  )

  return subcategories
}
