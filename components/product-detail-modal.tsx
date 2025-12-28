"use client"
import { useState } from "react"
import Image from "next/image"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import type { ProductView } from "@/lib/supabase/types"

interface ProductDetailModalProps {
  product: ProductView | null
  isOpen: boolean
  onClose: () => void
}

export function ProductDetailModal({ product, isOpen, onClose }: ProductDetailModalProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  if (!product || !product.images || product.images.length === 0) {
    return null
  }

  const images = product.images

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="!max-w-none w-[95vw] h-[95vh] p-0 border-0 bg-white shadow-2xl rounded-2xl overflow-hidden flex flex-col">
        <DialogTitle className="sr-only">{product.name}</DialogTitle>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-50 p-2 bg-white rounded-full shadow-lg hover:bg-gray-50 transition-colors border border-gray-200"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Main Content Layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* Image Gallery */}
          <div className="flex-[7] flex flex-col gap-4 p-8 bg-gradient-to-br from-gray-50 to-white overflow-y-auto">
            {/* Main Image */}
            <div className="relative flex-1 bg-white rounded-2xl overflow-hidden group border border-gray-200 shadow-md">
              <Image
                src={images[currentImageIndex] || "/placeholder.svg"}
                alt={`${product.name} - View ${currentImageIndex + 1}`}
                fill
                className="object-contain p-8"
              />

              {/* Navigation Buttons */}
              {images.length > 1 && (
                <div className="absolute inset-0 flex items-center justify-between px-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-16 w-16 rounded-full bg-white/95 hover:bg-white shadow-lg border border-gray-200"
                    onClick={prevImage}
                  >
                    <ChevronLeft className="h-8 w-8" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-16 w-16 rounded-full bg-white/95 hover:bg-white shadow-lg border border-gray-200"
                    onClick={nextImage}
                  >
                    <ChevronRight className="h-8 w-8" />
                  </Button>
                </div>
              )}

              {/* Image Counter */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/70 text-white px-6 py-3 rounded-full text-sm font-semibold">
                {currentImageIndex + 1} / {images.length}
              </div>
            </div>

            {/* Thumbnail Strip */}
            {images.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2 px-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`relative h-28 w-28 rounded-xl overflow-hidden border-3 transition-all flex-shrink-0 ${
                      idx === currentImageIndex
                        ? "border-primary shadow-lg scale-105"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    <Image src={img || "/placeholder.svg"} alt={`Thumbnail ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information Sidebar */}
          <div className="flex-[3] flex flex-col bg-white border-l border-gray-200">
            <div className="flex-1 overflow-y-auto">
              <div className="p-8 space-y-6">
                {/* Header Section */}
                <div className="pb-6 border-b border-gray-200">
                  <h1 className="text-3xl font-bold mb-4 text-foreground leading-tight">{product.name}</h1>
                  <div className="flex flex-col gap-2">
                    <Badge className="font-mono text-xs bg-gray-100 text-gray-800 border-0 px-3 py-2 w-fit font-semibold">
                      {product.codeCM}
                    </Badge>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs px-3 py-2 font-medium">
                        {product.category}
                      </Badge>
                      {product.subcategory && (
                        <Badge variant="secondary" className="text-xs px-3 py-2 font-medium">
                          {product.subcategory}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Info Sections Container */}
                <div className="space-y-5">
                  {/* Description Section */}
                  {product.description && product.description !== "<NA>" ? (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Description
                      </h3>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                        {product.description}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Description
                      </h3>
                      <p className="text-sm text-gray-400 italic">No description available</p>
                    </div>
                  )}

                  {/* Long Description Section */}
                  {product.longDescription && product.longDescription !== "<NA>" ? (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Long Description
                      </h3>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                        {product.longDescription}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Long Description
                      </h3>
                      <p className="text-sm text-gray-400 italic">No long description available</p>
                    </div>
                  )}

                  {/* Features Section */}
                  {product.features && product.features !== "<NA>" ? (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Features
                      </h3>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{product.features}</p>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Features
                      </h3>
                      <p className="text-sm text-gray-400 italic">No features listed</p>
                    </div>
                  )}

                  {/* Suitability Section */}
                  {product.suitability && product.suitability !== "<NA>" ? (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Suitability
                      </h3>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                        {product.suitability}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Suitability
                      </h3>
                      <p className="text-sm text-gray-400 italic">No suitability information available</p>
                    </div>
                  )}

                  {/* Care Section */}
                  {product.care && product.care !== "<NA>" ? (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Care & Maintenance
                      </h3>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{product.care}</p>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Care & Maintenance
                      </h3>
                      <p className="text-sm text-gray-400 italic">No care information available</p>
                    </div>
                  )}

                  {/* Packaging & Recycling Section */}
                  {product.packagingAndRecyclingInfo && product.packagingAndRecyclingInfo !== "<NA>" ? (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Packaging & Recycling
                      </h3>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                        {product.packagingAndRecyclingInfo}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Packaging & Recycling
                      </h3>
                      <p className="text-sm text-gray-400 italic">No packaging information available</p>
                    </div>
                  )}

                  {/* Barcode Section */}
                  {product.barcode && (
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mt-6">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Barcode</h3>
                      <p className="font-mono font-bold text-sm break-all text-foreground">{product.barcode}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
