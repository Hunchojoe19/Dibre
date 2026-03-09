"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { FootballCarouselImage } from "@/types"

const footballImages: FootballCarouselImage[] = [
  {
    src: "https://images.pexels.com/photos/47730/the-ball-stadion-football-the-pitch-47730.jpeg?cs=srgb&dl=pexels-pixabay-47730.jpg&fm=jpg",
    alt: "Modern football stadium with green pitch",
    title: "Professional Stadium",
  },
  {
    src: "https://static0.givemesportimages.com/wordpress/wp-content/uploads/2025/01/ranking-the-25-best-stadiums-in-world-football-2025.jpg",
    alt: "Football pitch aerial view",
    title: "Training Ground",
  },
  {
    src: "https://www.shutterstock.com/image-photo/asian-football-player-standing-on-600nw-430409128.jpg",
    alt: "Community football field",
    title: "Community Field",
  },
  {
    src: "https://i.pinimg.com/736x/75/ff/2a/75ff2a3e456d04651fe06bc9e5e392c6.jpg",
    alt: "Soccer stadium with floodlights",
    title: "Night Stadium",
  },
  {
    src: "https://wdd.my/wp-content/uploads/2024/12/d75ef9d4-892c-4724-becc-840ceef22954-1-1024x536.webp",
    alt: "Indoor football arena",
    title: "Indoor Arena",
  },
]

export function FootballCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const nextSlide = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setCurrentIndex((prevIndex) => (prevIndex + 1) % footballImages.length)
    setTimeout(() => setIsTransitioning(false), 1200)
  }

  const prevSlide = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setCurrentIndex((prevIndex) => (prevIndex - 1 + footballImages.length) % footballImages.length)
    setTimeout(() => setIsTransitioning(false), 1200)
  }

  const goToSlide = (index: number) => {
    if (isTransitioning || index === currentIndex) return
    setIsTransitioning(true)
    setCurrentIndex(index)
    setTimeout(() => setIsTransitioning(false), 1200)
  }

  // Auto-advance carousel
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isTransitioning) {
        nextSlide()
      }
    }, 6000)
    return () => clearInterval(timer)
  }, [isTransitioning])

  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl shadow-2xl group">
      <div className="relative w-full h-full">
        {footballImages.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-all duration-1000 ease-out ${
              index === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            <div className="relative w-full h-full overflow-hidden">
              {/* Main Image with dramatic zoom effect */}
              <Image
                src={image.src || "/placeholder.svg"}
                alt={image.alt}
                fill
                className={`object-cover transition-all duration-1500 ease-out ${
                  index === currentIndex ? "scale-100 rotate-0 blur-0" : "scale-[3] rotate-6 blur-sm"
                }`}
                style={{
                  transformOrigin: "center center",
                  filter: index === currentIndex ? "brightness(1) contrast(1.1)" : "brightness(0.7) contrast(0.8)",
                }}
                priority={index === 0}
              />

              {/* Animated particles overlay */}
              <div className="absolute inset-0 opacity-30">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className={`absolute w-2 h-2 bg-white rounded-full transition-all duration-2000 ${
                      index === currentIndex ? "animate-pulse" : "opacity-0"
                    }`}
                    style={{
                      left: `${20 + i * 15}%`,
                      top: `${30 + (i % 2) * 40}%`,
                      animationDelay: `${i * 0.3}s`,
                    }}
                  />
                ))}
              </div>

              {/* Dynamic gradient overlay */}
              <div
                className={`absolute inset-0 bg-gradient-to-br from-black/40 via-transparent to-blue-900/30 transition-all duration-1000 ${
                  index === currentIndex ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Zoom burst effect */}
              <div
                className={`absolute inset-0 bg-radial-gradient from-transparent via-white/5 to-transparent transition-all duration-800 ${
                  index === currentIndex ? "opacity-100 scale-100" : "opacity-0 scale-150"
                }`}
              />
            </div>

            {/* Enhanced title with multiple animations */}
            <div
              className={`absolute bottom-6 left-6 text-white transition-all duration-1000 delay-500 ${
                index === currentIndex ? "translate-y-0 opacity-100 scale-100" : "translate-y-12 opacity-0 scale-95"
              }`}
            >
              <div className="backdrop-blur-sm bg-black/20 rounded-lg p-4 border border-white/10">
                <h3 className="text-xl font-bold drop-shadow-lg mb-2">{image.title}</h3>
                <div className="flex items-center space-x-2">
                  <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-green-500 rounded-full"></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating navigation buttons */}
      <Button
        variant="outline"
        size="icon"
        className="absolute left-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 border-white/20 hover:border-white/40 text-white backdrop-blur-md transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:-translate-x-1 group-hover:translate-x-0"
        onClick={prevSlide}
        disabled={isTransitioning}
      >
        <ChevronLeft className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-0.5" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="absolute right-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 border-white/20 hover:border-white/40 text-white backdrop-blur-md transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:translate-x-1 group-hover:translate-x-0"
        onClick={nextSlide}
        disabled={isTransitioning}
      >
        <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5" />
      </Button>

      {/* Animated progress dots */}
      <div className="absolute bottom-6 right-6 flex space-x-3">
        {footballImages.map((_, index) => (
          <button
            key={index}
            className={`relative transition-all duration-500 rounded-full overflow-hidden ${
              index === currentIndex
                ? "w-10 h-3 bg-white shadow-lg"
                : "w-3 h-3 bg-white/40 hover:bg-white/70 hover:scale-125"
            }`}
            onClick={() => goToSlide(index)}
            disabled={isTransitioning}
          >
            {index === currentIndex && (
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-green-500 animate-pulse"></div>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
