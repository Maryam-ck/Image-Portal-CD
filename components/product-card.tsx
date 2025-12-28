"use client"

import type React from "react"

import Image from "next/image"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { ProductView } from "@/lib/supabase/types"

export function ProductCard({ product, viewMode }: { product: ProductView; viewMode: "grid" | "list" }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const hasMultipleImages = product.images.length > 1

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev + 1) % product.images.length)
  }

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length)
  }

  if (viewMode === "list") {
    return (
      <Card className="flex items-center p-4 gap-4 overflow-hidden border-muted">
        <div className="h-16 w-16 relative flex-shrink-0 bg-muted rounded-md overflow-hidden">
          <Image
            src={product.images[currentImageIndex] || "/placeholder.svg"}
            alt={product.name}
            fill
            className="object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold truncate text-sm">{product.name}</h3>
          </div>
          <div className="flex gap-2 text-[10px] text-muted-foreground mt-1">
            <span>Code: {product.codeCM}</span>
            <span>•</span>
            <span>{product.category}</span>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden flex flex-col h-full group transition-all hover:shadow-md border-muted p-0">
      <div className="aspect-square relative bg-muted overflow-hidden">
        <Image
          src={product.images[currentImageIndex] || "/placeholder.svg"}
          alt={product.name}
          fill
          className="object-cover transition-transform group-hover:scale-105"
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.src = "/placeholder.svg"
          }}
        />

        {hasMultipleImages && (
          <div className="absolute inset-0 flex items-center justify-between p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="secondary"
              size="icon"
              className="h-8 w-8 rounded-full bg-white/80 hover:bg-white"
              onClick={prevImage}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="h-8 w-8 rounded-full bg-white/80 hover:bg-white"
              onClick={nextImage}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
          {product.images.map((_, i) => (
            <div
              key={i}
              className={`h-1 w-3 rounded-full transition-all ${
                i === currentImageIndex ? "bg-primary w-6" : "bg-white/50"
              }`}
            />
          ))}
        </div>

        <Badge className="absolute top-2 right-2 font-mono text-[10px]" variant="secondary">
          {product.codeCM}
        </Badge>
      </div>
      <CardContent className="p-3 flex-1 flex flex-col justify-between gap-2">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">
            {product.subcategory}
          </p>
          <h3 className="font-medium text-xs leading-tight line-clamp-2">{product.name}</h3>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] text-muted-foreground font-mono">EAN: {product.barcode}</p>
        </div>
      </CardContent>
    </Card>
  )
}
