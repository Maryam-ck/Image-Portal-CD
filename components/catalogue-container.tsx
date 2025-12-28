"use client"

import { useState, useMemo } from "react"
import { Search, LayoutGrid, List } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ProductCard } from "@/components/product-card"
import { ProductDetailModal } from "@/components/product-detail-modal"
import { fetchAllProducts, fetchCategories } from "@/lib/supabase/queries"
import type { ProductView } from "@/lib/supabase/types"
import { useSessionTimer } from "@/hooks/use-session-timer"
import useSWR from "swr"

export function CatalogueContainer() {
  useSessionTimer(60)

  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("all")
  const [subcategory, setSubcategory] = useState("all")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [selectedProduct, setSelectedProduct] = useState<ProductView | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const { data: products, error, isLoading } = useSWR<ProductView[]>("products", fetchAllProducts)
  const { data: categories } = useSWR<string[]>("categories", fetchCategories)

  const subcategories = useMemo(() => {
    if (!products || category === "all") return []
    return Array.from(new Set(products.filter((p) => p.category === category).map((p) => p.subcategory)))
  }, [products, category])

  const filteredProducts = useMemo(() => {
    if (!products) return []
    return products.filter(
      (p) =>
        (search === "" ||
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.codeCM.toLowerCase().includes(search.toLowerCase())) &&
        (category === "all" || p.category === category) &&
        (subcategory === "all" || p.subcategory === subcategory),
    )
  }, [search, category, subcategory, products])

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
        <p className="mt-4 text-muted-foreground">Loading catalogue...</p>
      </div>
    )
  }

  if (error || !products) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-red-500 font-medium">Failed to load products</p>
        <p className="text-sm text-muted-foreground mt-2">Check browser console for details</p>
      </div>
    )
  }

  return (
    <>
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold mb-6">Product Catalogue</h1>

          {/* Search Bar */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or product code..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Filters and View Toggle */}
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="flex gap-4 flex-1">
              {/* Category Filter */}
              <Select
                value={category}
                onValueChange={(val) => {
                  setCategory(val)
                  setSubcategory("all")
                }}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories?.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {subcategories.length > 0 && (
                <Select value={subcategory} onValueChange={setSubcategory}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Subcategory" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subcategories</SelectItem>
                    {subcategories.map((subcat) => (
                      <SelectItem key={subcat} value={subcat}>
                        {subcat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* View Mode Toggle */}
            <div className="border rounded-md flex p-1 bg-muted/50">
              <Button
                variant={viewMode === "grid" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setViewMode("grid")}
                className="h-8 w-8"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setViewMode("list")}
                className="h-8 w-8"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Results count */}
        <p className="text-sm text-muted-foreground mb-4">
          Showing {filteredProducts.length} of {products?.length} products
        </p>

        {/* Products Grid/List */}
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-6"
              : "space-y-4"
          }
        >
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => {
                setSelectedProduct(product)
                setIsModalOpen(true)
              }}
              className="cursor-pointer"
            >
              <ProductCard product={product} viewMode={viewMode} />
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-20 bg-muted/20 rounded-xl border-2 border-dashed">
            <p className="text-muted-foreground">No products found matching your search.</p>
          </div>
        )}
      </div>

      {selectedProduct && (
        <ProductDetailModal product={selectedProduct} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      )}
    </>
  )
}
