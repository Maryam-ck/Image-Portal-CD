// Database types matching your Supabase schema (mirroring CSV exactly)
export interface Product {
  id: string
  productcode_norm: string | null
  itemcode: string | null
  code_cm: string // Main identifier (e.g., COOBA0001)
  description: string | null
  long_description: string | null
  unit_barcode: string | null
  outer_box_barcode: string | null
  weight_per_item_kg: number | null
  inner_pack_length_cm: number | null
  inner_pack_width_cm: number | null
  inner_pack_height_cm: number | null
  front_image_url: string | null
  packaging_and_recycling_info: string | null
  suitability: string | null
  care: string | null
  features: string | null
  supp_code: string | null
  name_description: string
  cm_cost_ex_vat: string | null
  rrp_inc_vat: string | null
  category: string
  subcategory: string | null
  created_at: string
  updated_at: string
}

// ImageKit Configuration
export const IMAGEKIT_BASE_URL = "https://ik.imagekit.io/huu5szegs/CooksDepotAIGen"
export const IMAGEKIT_VIEWS = ["top.png", "side.png", "front_45.png", "lifestyle.png"]

// View model for the frontend
export interface ProductView {
  id: string
  codeCM: string
  name: string
  description: string | null
  longDescription: string | null
  barcode: string
  category: string
  subcategory: string | null
  images: string[]
  packagingAndRecyclingInfo: string | null
  suitability: string | null
  care: string | null
  features: string | null
}

// Helper to convert database product to view model with dynamic ImageKit URLs
export function toProductView(product: Product): ProductView {
  // Construct 4 dynamic URLs for ImageKit
  const images = IMAGEKIT_VIEWS.map((view) => `${IMAGEKIT_BASE_URL}/${product.code_cm}/${view}`)

  return {
    id: product.id,
    codeCM: product.code_cm,
    name: product.name_description,
    description: product.description,
    longDescription: product.long_description,
    barcode: product.unit_barcode || product.outer_box_barcode || "",
    category: product.category,
    subcategory: product.subcategory || null,
    images: images,
    packagingAndRecyclingInfo: product.packaging_and_recycling_info,
    suitability: product.suitability,
    care: product.care,
    features: product.features,
  }
}
