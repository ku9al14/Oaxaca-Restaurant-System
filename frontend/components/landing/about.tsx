import Image from "next/image"

export function About() {
  return (
    <section id="about" className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="relative aspect-[4/5] rounded-lg overflow-hidden">
              <Image
                src="/images/food-spread.png"
                alt="Traditional Mexican food spread"
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-secondary rounded-lg flex items-center justify-center">
              <div className="text-center">
                <span className="font-serif text-3xl font-bold text-secondary-foreground block">100</span>
                <span className="font-sans text-xs uppercase tracking-wide text-secondary-foreground">Years of Tradition</span>
              </div>
            </div>
          </div>

          <div>
            <span className="font-sans text-primary uppercase tracking-widest text-sm font-medium">
              Our Story
            </span>
            <h2 className="font-serif text-3xl md:text-5xl text-foreground mt-4 mb-6 text-balance">
              A Legacy of Authentic Flavors
            </h2>
            <p className="font-sans text-muted-foreground leading-relaxed mb-6">
              Founded in 1926, Grupo 34 began as a humble family kitchen in the heart of Mexico. 
              Our founders believed that the best food comes from recipes passed down through 
              generations, made with love and the freshest ingredients.
            </p>
            <p className="font-sans text-muted-foreground leading-relaxed mb-8">
              Today, we continue that tradition, bringing the authentic tastes of Mexico to your 
              table. Every dish tells a story of our heritage, our culture, and our passion for 
              creating memorable dining experiences.
            </p>

            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <span className="font-serif text-3xl md:text-4xl font-bold text-primary block">50+</span>
                <span className="font-sans text-xs uppercase tracking-wide text-muted-foreground">Traditional Dishes</span>
              </div>
              <div className="text-center">
                <span className="font-serif text-3xl md:text-4xl font-bold text-primary block">100%</span>
                <span className="font-sans text-xs uppercase tracking-wide text-muted-foreground">Fresh Ingredients</span>
              </div>
              <div className="text-center">
                <span className="font-serif text-3xl md:text-4xl font-bold text-primary block">4.9</span>
                <span className="font-sans text-xs uppercase tracking-wide text-muted-foreground">Customer Rating</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
