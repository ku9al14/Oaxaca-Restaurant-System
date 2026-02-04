import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"

const menuItems = [
  {
    name: "Tacos al Pastor",
    description: "Marinated pork with pineapple, cilantro, onion on corn tortillas",
    price: "£14.99",
    image: "/images/taco-platter.png",
    tag: "Popular"
  },
  {
    name: "Carne Asada Tacos",
    description: "Grilled steak with fresh salsa verde, lime, and cilantro",
    price: "£16.99",
    image: "/images/steak-tacos.png",
    tag: "Chef's Choice"
  },
  {
    name: "Enchiladas Verdes",
    description: "Rolled tortillas with chicken, green tomatillo sauce, and queso fresco",
    price: "£15.99",
    image: "/images/food-spread.png",
    tag: null
  },
  {
    name: "Burrito Bowl",
    description: "Rice, beans, peppers, corn, avocado, sour cream with your choice of protein",
    price: "£17.99",
    image: "/images/hero-bowl.png",
    tag: "New"
  },
]

export function Menu() {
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

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {menuItems.map((item) => (
            <Card key={item.name} className="group overflow-hidden bg-card border-0 shadow-md hover:shadow-xl transition-shadow">
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src={item.image || "/placeholder.svg"}
                  alt={item.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {item.tag && (
                  <span className="absolute top-4 left-4 bg-primary text-primary-foreground font-sans text-xs uppercase tracking-wide px-3 py-1 rounded-full">
                    {item.tag}
                  </span>
                )}
              </div>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-serif text-xl text-card-foreground">{item.name}</h3>
                  <span className="font-serif text-lg font-semibold text-primary whitespace-nowrap">{item.price}</span>
                </div>
                <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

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
