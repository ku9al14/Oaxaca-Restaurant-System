import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Leaf, Wheat, AlertTriangle, Flame } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/landing/footer";
import { fetchMenuItem, fetchMenuItems } from "@/lib/api";
import { AddToBasketButton } from "./AddToBasketButton";
import { MenuItem } from "@/types/menu";
import CustomizationOptions from "./CustomizationOptions";

// Map categories to images
const CATEGORY_IMAGES: Record<string, string> = {
  "Drinks": "/images/hero-bowl.png",
  "Starters": "/images/food-spread.png",
  "Tacos": "/images/steak-tacos.png",
  "Burritos": "/images/taco-platter.png",
  "Mains": "/images/steak-tacos.png",
  "Sides": "/images/food-spread.png",
  "Desserts": "/images/hero-bowl.png",
  "Alcohol": "/images/taco-platter.png",
};

// Get image based on category
function getItemImage(item: MenuItem): string {
  if (item.image && !item.image.startsWith("http")) {
    return item.image;
  }
  return CATEGORY_IMAGES[item.category_details?.name ?? ""] || "/images/food-spread.png";
}

interface PageProps {
  params: Promise<{ id: string }>;
}

// Generate static paths for all menu items
export async function generateStaticParams() {
  try {
    const items = await fetchMenuItems();
    return items.map((item) => ({ id: String(item.id) }));
  } catch {
    return [];
  }
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const item = await fetchMenuItem(Number(id));
    return {
      title: `${item.name} | Grupo 34 Menu`,
      description: item.description,
    };
  } catch {
    return {
      title: "Menu Item | Grupo 34",
    };
  }
}

export default async function MenuItemPage({ params }: PageProps) {
  const { id } = await params;

  let item;
  try {
    item = await fetchMenuItem(Number(id));
  } catch {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-20">
        {/* Back Navigation */}
        <div className="container mx-auto px-4 py-6">
          <Link
            href="/menu-page"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors font-sans text-sm uppercase tracking-wide"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Menu
          </Link>
        </div>

        {/* Item Detail */}
        <section className="container mx-auto px-4 pb-16 md:pb-24">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
            {/* Image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src={getItemImage(item)}
                alt={item.name}
                fill
                className="object-cover"
                priority
              />
              {/* Decorative gradient overlay at bottom */}
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/20 to-transparent" />
            </div>

            {/* Details */}
            <div className="flex flex-col lg:py-4">
              {/* Category Badge */}
              {item.category_details && (
                <span className="font-sans text-primary uppercase tracking-widest text-sm font-medium mb-3">
                  {item.category_details.name}
                </span>
              )}

              {/* Name */}
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground mb-4 leading-tight">
                {item.name}
              </h1>

              {/* Price */}
              <span className="font-serif text-3xl md:text-4xl font-semibold text-primary mb-8">
                £{item.price}
              </span>

              {/* Description */}
              <p className="font-sans text-muted-foreground leading-relaxed text-lg mb-8">
                {item.description}
              </p>

              {/* Dietary Badges */}
              <div className="flex flex-wrap gap-3 mb-8">
                {item.is_vegan && (
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 text-green-700 font-sans text-sm font-medium border border-green-200">
                    <Leaf className="h-4 w-4" />
                    Vegan
                  </span>
                )}
                {item.is_vegetarian && !item.is_vegan && (
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 text-green-700 font-sans text-sm font-medium border border-green-200">
                    <Leaf className="h-4 w-4" />
                    Vegetarian
                  </span>
                )}
                {item.is_gluten_free && (
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 text-amber-700 font-sans text-sm font-medium border border-amber-200">
                    <Wheat className="h-4 w-4" />
                    Gluten-Free
                  </span>
                )}
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted text-muted-foreground font-sans text-sm font-medium">
                  <Flame className="h-4 w-4" />
                  {item.calories} calories
                </span>
              </div>

              {/* Allergens as Tags */}
              {item.allergen_details && item.allergen_details.length > 0 && (
                <div className="mb-8">
                  <p className="font-sans text-sm text-muted-foreground mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    Contains allergens:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.allergen_details.map((allergen) => (
                      <span
                        key={allergen.id}
                        className="inline-flex items-center px-3 py-1.5 rounded-full bg-orange-50 text-orange-700 font-sans text-sm border border-orange-200"
                      >
                        {allergen.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Divider */}
              <div className="border-t border-border my-4" />

              {/* Customisation Options */}
              <CustomizationOptions />

              {/* Add to Basket Button */}
              <div className="mt-4">
                <AddToBasketButton item={item} />
              </div>

              {/* Additional Info */}
              <div className="mt-8 p-5 rounded-xl bg-muted/50">
                <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                  All our dishes are prepared fresh daily using authentic Mexican recipes and the finest ingredients.
                  Please inform your server of any dietary requirements or allergies.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
