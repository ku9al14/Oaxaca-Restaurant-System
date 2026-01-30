import Image from "next/image"
import Link from "next/link"
import { Facebook, Instagram, Twitter } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-white py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo.png"
              alt="Grupo 34 Logo"
              width={50}
              height={50}
              className="object-contain"
            />
            <span className="font-serif text-xl text-[#39204f]">Grupo 34</span>
          </div>

          <nav className="flex flex-wrap justify-center gap-6">
            <Link href="#about" className="font-sans text-[#39204f]/70 hover:text-[#39204f] text-sm transition-colors">
              About
            </Link>
            <Link href="#menu" className="font-sans text-[#39204f]/70 hover:text-[#39204f] text-sm transition-colors">
              Menu
            </Link>
            <Link href="#gallery" className="font-sans text-[#39204f]/70 hover:text-[#39204f] text-sm transition-colors">
              Gallery
            </Link>
            <Link href="#contact" className="font-sans text-[#39204f]/70 hover:text-[#39204f] text-sm transition-colors">
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <a 
              href="#" 
              className="w-10 h-10 rounded-full bg-[#39204f]/10 flex items-center justify-center text-[#39204f]/70 hover:bg-primary hover:text-white transition-colors"
              aria-label="Facebook"
            >
              <Facebook size={18} />
            </a>
            <a 
              href="#" 
              className="w-10 h-10 rounded-full bg-[#39204f]/10 flex items-center justify-center text-[#39204f]/70 hover:bg-primary hover:text-white transition-colors"
              aria-label="Instagram"
            >
              <Instagram size={18} />
            </a>
            <a 
              href="#" 
              className="w-10 h-10 rounded-full bg-[#39204f]/10 flex items-center justify-center text-[#39204f]/70 hover:bg-primary hover:text-white transition-colors"
              aria-label="Twitter"
            >
              <Twitter size={18} />
            </a>
          </div>
        </div>

        <div className="border-t border-[#39204f]/10 mt-8 pt-8 text-center">
          <p className="font-sans text-[#39204f]/50 text-sm">
            &copy; {new Date().getFullYear()} Grupo 34. All rights reserved. Serving authentic Mexican cuisine since 1926.
          </p>
        </div>
      </div>
    </footer>
  )
}
