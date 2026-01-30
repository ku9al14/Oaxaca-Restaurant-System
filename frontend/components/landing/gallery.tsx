import Image from "next/image"

const galleryImages = [
  {
    src: "/gallery/mexican-cuisine-europe-scaled.png",
    alt: "Burrito bowl with fresh ingredients",
    className: "col-span-2 row-span-2"
  },
  {
    src: "/gallery/mexican-cuisine-in-the-world-scaled.png",
    alt: "Carne asada tacos",
    className: "col-span-1 row-span-1"
  },
  {
    src: "/gallery/mexican-cuisine-more-than-scaled.png",
    alt: "Tacos al pastor platter",
    className: "col-span-1 row-span-1"
  },
  {
    src: "/gallery/mexican-cuisine-united-states-tex-mex-scaled.png",
    alt: "Enchiladas verdes with salsas",
    className: "col-span-2 row-span-1"
  },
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

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px] md:auto-rows-[250px]">
          {galleryImages.map((image, index) => (
            <div 
              key={index} 
              className={`relative overflow-hidden rounded-lg group ${image.className}`}
            >
              <Image
                src={image.src || "/placeholder.svg"}
                alt={image.alt}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-[#39204f]/0 group-hover:bg-[#39204f]/40 transition-colors duration-300" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
