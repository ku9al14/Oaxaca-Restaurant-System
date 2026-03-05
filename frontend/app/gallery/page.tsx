"use client";

import Image from "next/image";
import { useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/landing/footer";
import Link from "next/link";

const images = [
  "/gallery/mexican-cuisine-europe-scaled.png",
  "/gallery/mexican-cuisine-in-the-world-scaled.png",
  "/gallery/mexican-cuisine-more-than-scaled.png",
  "/gallery/mexican-cuisine-united-states-tex-mex-scaled.png",
  "/gallery/person-holding.avif",
  "/gallery/mexican-cuisine2.avif",
  "/gallery/mexican-cuisine3.avif",
  "/gallery/mexican-cuisine4.avif",
  "/gallery/mexican.avif",
];

export default function GalleryPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background py-24 px-6">
        {/* Header */}
        <div className="text-center mb-14">
          <h1 className="text-4xl md:text-5xl font-serif mb-4 text-primary">
            Our Gallery
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            A glimpse into our dishes, atmosphere, and experience.
          </p>
        </div>

        {/* Grid */}
        <div className="max-w-6xl mx-auto grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {images.map((src, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-xl shadow-lg cursor-pointer"
              onClick={() => setSelectedImage(src)}
            >
              <Image
                src={src}
                alt={`Gallery image ${index + 1}`}
                width={500}
                height={500}
                className="w-full h-72 object-cover transition-transform duration-500 group-hover:scale-110"
              />

              {/* Dark overlay on hover */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300" />

              {/* Center text on hover */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="text-white font-semibold text-lg">View</span>
              </div>
            </div>
          ))}
        </div>

        {/* Fullscreen Image Modal */}
        {selectedImage && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6">
            <div className="relative max-w-4xl w-full">
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute -top-12 right-0 text-white text-xl bg-black/60 px-4 py-2 rounded-lg hover:bg-black"
              >
                Close
              </button>

              <Image
                src={selectedImage}
                alt="Expanded image"
                width={1200}
                height={800}
                className="w-full h-auto rounded-lg"
              />
            </div>
          </div>
        )}

        {/* Menu CTA */}
        <div className="text-center mt-16">
          <p className="text-lg font-serif">
            Feeling hungry? Check out{" "}
            <Link
              href="/menu-page"
              className="text-primary font-semibold underline hover:opacity-80"
            >
              our menu!
            </Link>
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
}
