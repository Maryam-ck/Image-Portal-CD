// Keeping it for reference only. All data logic has moved to lib/supabase/

export interface Product {
  id: string
  suppCode: string
  codeCM: string
  name: string
  category: string
  subcategory: string
  barcode: string
  price: string
  image: string
}

// DEPRECATED: Use lib/supabase/queries.ts instead
export const MOCK_DATA: Product[] = []
