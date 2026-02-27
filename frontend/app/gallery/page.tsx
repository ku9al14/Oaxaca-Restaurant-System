"use client";

import Image from "next/image";

const images = [
  "/gallery/mexican-cuisine-europe-scaled.jpg",
  "/gallery/mexican-cuisine-in-the-world-scaled.jpg",
  "/gallery/gallery3.jpg",
  "/gallery/gallery4.jpg",
  "/gallery/gallery5.jpg",
  "/gallery/gallery6.jpg",
  "/gallery/gallery7.jpg",
  "/gallery/gallery8.jpg",
  "/gallery/gallery9.jpg",
];

export default function GalleryPage() {
  return (
    <div className="min-h-screen bg-background py-16 px-6">
      {/* Header */}
      <div className="text-center mb-14">
        <h1 className="text-4xl md:text-5xl font-serif mb-4">Our Gallery</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          A glimpse into our dishes, atmosphere, and experience.
        </p>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {images.map((src, index) => (
          <div
            key={index}
            className="group relative overflow-hidden rounded-xl shadow-lg"
          >
            {/* Image */}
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
    </div>
  );
}
