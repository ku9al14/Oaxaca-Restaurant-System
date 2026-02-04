import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { RevealWaveImage } from "@/components/ui/reveal-wave-image"

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 pb-32">
      <div className="absolute inset-0 z-0">
        <RevealWaveImage
          src="/images/hero-bowl.png"
          waveSpeed={0.3}
          waveFrequency={2.0}
          waveAmplitude={0.15}
          revealRadius={0.4}
          revealSoftness={0.8}
          pixelSize={2}
          mouseRadius={0.5}
          className="h-full w-full"
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 text-center pointer-events-none">
        <div className="max-w-3xl mx-auto">
          <Image
            src="/images/logo.png"
            alt="Grupo 34 Logo"
            width={180}
            height={180}
            className="mx-auto mb-6 pointer-events-none"
          />
          <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl text-white font-bold mb-6 text-balance [text-shadow:_0_0_40px_rgb(0_0_0_/_80%),_0_0_20px_rgb(0_0_0_/_60%)]">
            Authentic Mexican Cuisine
          </h1>
          <p className="font-sans text-lg md:text-xl text-white/90 font-bold mb-8 max-w-xl mx-auto leading-relaxed [text-shadow:_0_0_30px_rgb(0_0_0_/_70%),_0_0_15px_rgb(0_0_0_/_50%)]">
            Experience the rich flavors of Mexico with our traditional family recipes,
            passed down through generations since 1926.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pointer-events-auto">
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-sans uppercase tracking-wide px-8"
              asChild
            >
              <Link href="/menu-page">View Our Menu</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-[#39204f] font-sans uppercase tracking-wide px-8 bg-transparent shadow-[0_0_40px_rgb(0_0_0_/_80%),_0_0_20px_rgb(0_0_0_/_60%)] [text-shadow:_0_0_80px_rgb(0_0_0_/_100%),_0_0_60px_rgb(0_0_0_/_100%),_0_0_40px_rgb(0_0_0_/_100%),_0_0_20px_rgb(0_0_0_/_100%)] hover:[text-shadow:none]"
            >
              Make a Reservation
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce z-10 pointer-events-none">
        <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center pt-2">
          <div className="w-1 h-3 bg-white rounded-full" />
        </div>
      </div>
    </section>
  )
}
