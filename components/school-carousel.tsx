"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"

const images = [
  {
    src: "https://cdn.asn24.com/news/photo/202110/147622_147941_1930.jpg",
  },
  {
    src: "https://www.kgnews.co.kr/data/photos/20201041/art_16020252645978_8d1162.jpg",
  },
  {
    src: "https://www.cyberguardians.or.kr/resources/upload/202504150232408242.jpg",
  },
]

export function SchoolCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length)
    }, 5000)

    return () => clearInterval(timer)
  }, [])

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }

  return (
    <div
      className="relative w-full h-[400px] md:h-[500px] bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl overflow-hidden group shadow-xl border border-gray-200"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {images.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-500 ${
            index === currentIndex ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={image.src || "/placeholder.svg"}
            alt={`덕영고등학교 이미지 ${index + 1}`}
            fill
            className="object-contain p-4"
          />
        </div>
      ))}

      <button
        onClick={goToPrevious}
        className={`absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-blue-600 p-3 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 ${
          isHovered ? "opacity-100" : "opacity-0"
        }`}
        aria-label="이전 이미지"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button
        onClick={goToNext}
        className={`absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-blue-600 p-3 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 ${
          isHovered ? "opacity-100" : "opacity-0"
        }`}
        aria-label="다음 이미지"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      <div
        className={`absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg transition-opacity ${
          isHovered ? "opacity-100" : "opacity-0"
        }`}
      >
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`rounded-full transition-all ${
              index === currentIndex ? "bg-blue-600 w-8 h-3" : "bg-gray-400 w-3 h-3 hover:bg-gray-500"
            }`}
            aria-label={`이미지 ${index + 1}로 이동`}
          />
        ))}
      </div>
    </div>
  )
}
