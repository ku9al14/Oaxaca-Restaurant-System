import { ConnoisseurStackInteractor } from "@/components/ui/connoisseur-stack-interactor"

const galleryItems = [
  {
    num: "01",
    name: "Burrito Bowl",
    clipId: "clip-original",
    image: "/gallery/mexican-cuisine-europe-scaled.png"
  },
  {
    num: "02",
    name: "Carne Asada",
    clipId: "clip-hexagons",
    image: "/gallery/mexican-cuisine-in-the-world-scaled.png"
  },
  {
    num: "03",
    name: "Tacos Pastor",
    clipId: "clip-pixels",
    image: "/gallery/mexican-cuisine-more-than-scaled.png"
  }
]

export function Gallery() {
  return (
    <section id="gallery" className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="font-sans text-primary uppercase tracking-widest text-sm font-medium">
            Gallery
          </span>
          <h2 className="font-serif text-3xl md:text-5xl text-foreground mt-4 mb-6 text-balance">
            A Feast for the Eyes
          </h2>
          <p className="font-sans text-muted-foreground leading-relaxed">
            Every dish is crafted with care and presented with pride.
            Take a glimpse at what awaits you at Grupo 34.
          </p>
        </div>

        <ConnoisseurStackInteractor items={galleryItems} />
      </div>
    </section>
  )
}
