import Image from "next/image"
import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 pb-32">
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-bowl.png"
          alt="Delicious Mexican food bowl"
          fill
          className="object-cover"
          priority
          unoptimized
        />
        <div className="absolute inset-0 bg-[#39204f]/60" />
      </div>

      <div className="relative z-10 container mx-auto px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <Image
            src="/images/logo.png"
            alt="Grupo 34 Logo"
            width={180}
            height={180}
            className="mx-auto mb-6"
          />
          <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl text-white mb-6 text-balance">
            Authentic Mexican Cuisine
          </h1>
          <p className="font-sans text-lg md:text-xl text-white/90 mb-8 max-w-xl mx-auto leading-relaxed">
            Experience the rich flavors of Mexico with our traditional family recipes, 
            passed down through generations since 1926.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-sans uppercase tracking-wide px-8"
            >
              View Our Menu
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-white text-white hover:bg-white hover:text-[#39204f] font-sans uppercase tracking-wide px-8 bg-transparent"
            >
              Make a Reservation
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center pt-2">
          <div className="w-1 h-3 bg-white rounded-full" />
        </div>
      </div>
    </section>
  )
}
