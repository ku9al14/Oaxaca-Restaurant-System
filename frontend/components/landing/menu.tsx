"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

interface MenuItem {
  id: number
  name: string
  description: string
  price: string
  image: string | null
  category_details: {
    id: number
    name: string
  } | null
}

// Fallback images based on category
const CATEGORY_IMAGES: Record<string, string> = {
  "Drinks": "/images/hero-bowl.png",
  "Starters": "/images/food-spread.png",
  "Tacos": "/images/steak-tacos.png",
  "Burritos": "/images/taco-platter.png",
  "Mains": "/images/steak-tacos.png",
  "Sides": "/images/food-spread.png",
  "Desserts": "/images/hero-bowl.png",
}

function getItemImage(item: MenuItem): string {
  if (item.image) {
    // If image starts with /media, prepend the backend URL
    if (item.image.startsWith('/media')) {
      return `http://127.0.0.1:8000${item.image}`
    }
    return item.image
  }
  return CATEGORY_IMAGES[item.category_details?.name ?? ""] || "/images/food-spread.png"
}

export function Menu() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchMenuItems() {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/menu-items/')
        if (response.ok) {
          const data = await response.json()
          // Map retail_price to price for frontend compatibility
          const mapped = data.map((item: any) => ({ ...item, price: item.retail_price ?? item.price }))
          // Take first 4 items for the landing page preview
          setMenuItems(mapped.slice(0, 4))
        }
      } catch (error) {
        console.error('Failed to fetch menu items:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMenuItems()
  }, [])

  return (
    <section id="menu" className="py-20 md:py-32 bg-muted">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="font-sans text-primary uppercase tracking-widest text-sm font-medium">
            Our Menu
          </span>
          <h2 className="font-serif text-3xl md:text-5xl text-foreground mt-4 mb-6 text-balance">
            Taste the Tradition
          </h2>
          <p className="font-sans text-muted-foreground leading-relaxed">
            Discover our carefully crafted menu featuring traditional Mexican recipes
            made with the finest ingredients and authentic spices.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : menuItems.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No menu items available at the moment.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {menuItems.map((item) => (
              <Card key={item.id} className="group overflow-hidden bg-card border-0 shadow-md hover:shadow-xl transition-shadow">
                <div className="relative aspect-square overflow-hidden">
                  <Image
                    src={getItemImage(item)}
                    alt={item.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {item.category_details && (
                    <span className="absolute top-4 left-4 bg-primary text-primary-foreground font-sans text-xs uppercase tracking-wide px-3 py-1 rounded-full">
                      {item.category_details.name}
                    </span>
                  )}
                </div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-serif text-xl text-card-foreground">{item.name}</h3>
                    <span className="font-serif text-lg font-semibold text-primary whitespace-nowrap">£{item.price}</span>
                  </div>
                  <p className="font-sans text-sm text-muted-foreground leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            href="/menu-page"
            className="inline-flex items-center gap-2 font-sans text-primary hover:text-primary/80 uppercase tracking-wide text-sm font-medium transition-colors"
          >
            View Full Menu
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mt-0.5">
              <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>
      </div>
    </section>
  )
}
