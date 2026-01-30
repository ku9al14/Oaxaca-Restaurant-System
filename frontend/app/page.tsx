import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { About } from "@/components/landing/about"
import { Menu } from "@/components/landing/menu"
import { Gallery } from "@/components/landing/gallery"
import { Contact } from "@/components/landing/contact"
import { Footer } from "@/components/landing/footer"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <Hero />
      <About />
      <Menu />
      <Gallery />
      <Contact />
      <Footer />
    </main>
  )
}
