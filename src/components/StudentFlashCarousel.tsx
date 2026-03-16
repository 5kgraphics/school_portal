'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sparkles, BookOpen, Users, GraduationCap, Laptop, Award, MessageCircle } from 'lucide-react'

interface StudentImage {
  src: string
  alt: string
  title: string
  description: string
  icon: typeof BookOpen
  color: string
}

const studentImages: StudentImage[] = [
  {
    src: '/images/students/library-students.png',
    alt: 'Northern Nigerian students studying in library',
    title: 'Karatu (Library Studies)',
    description: 'Students engaged in scholarly pursuit in our modern library',
    icon: BookOpen,
    color: 'from-blue-500 to-cyan-500'
  },
  {
    src: '/images/students/classroom-students.png',
    alt: 'Students in classroom wearing traditional attire',
    title: 'Koyarwa (Interactive Learning)',
    description: 'Engaging lectures with experienced scholars and mentors',
    icon: Users,
    color: 'from-green-500 to-emerald-500'
  },
  {
    src: '/images/students/campus-students.png',
    alt: 'Students on campus in Northern Nigerian attire',
    title: 'Al\'umma (Campus Community)',
    description: 'A vibrant community celebrating our rich cultural heritage',
    icon: GraduationCap,
    color: 'from-purple-500 to-pink-500'
  },
  {
    src: '/images/students/computer-lab-students.png',
    alt: 'Students in computer lab with traditional dress',
    title: 'Ilimin Fasaha (Tech Hub)',
    description: 'Modern technology facilities for digital learning',
    icon: Laptop,
    color: 'from-orange-500 to-red-500'
  },
  {
    src: '/images/students/graduation-students.png',
    alt: 'Graduating students in traditional Northern Nigerian attire',
    title: 'Digiri (Graduation Day)',
    description: 'Celebrating academic excellence and achievement',
    icon: Award,
    color: 'from-yellow-500 to-amber-500'
  },
  {
    src: '/images/students/discussion-students.png',
    alt: 'Students in discussion wearing traditional attire',
    title: 'Tattaunawa (Study Groups)',
    description: 'Collaborative learning in the spirit of unity',
    icon: MessageCircle,
    color: 'from-teal-500 to-cyan-500'
  }
]

export default function StudentFlashCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isFlashing, setIsFlashing] = useState(false)
  const [flashDirection, setFlashDirection] = useState<'left' | 'right'>('right')
  const [isHovered, setIsHovered] = useState(false)

  // Auto-rotate carousel with flash effect
  const rotateImages = useCallback(() => {
    if (isHovered) return
    
    setIsFlashing(true)
    setFlashDirection('right')
    
    setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % studentImages.length)
      setIsFlashing(false)
    }, 300)
  }, [isHovered])

  useEffect(() => {
    const interval = setInterval(rotateImages, 4000)
    return () => clearInterval(interval)
  }, [rotateImages])

  // Manual navigation
  const goToImage = (index: number) => {
    if (index === activeIndex) return
    setFlashDirection(index > activeIndex ? 'right' : 'left')
    setIsFlashing(true)
    
    setTimeout(() => {
      setActiveIndex(index)
      setIsFlashing(false)
    }, 300)
  }

  // Compute displayed images based on active index
  const getDisplayedImages = () => {
    const start = Math.max(0, Math.min(activeIndex - 1, studentImages.length - 3))
    return studentImages.slice(start, start + 3)
  }

  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 overflow-hidden relative">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-br from-green-200/30 to-blue-200/30 dark:from-green-900/20 dark:to-blue-900/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-gradient-to-br from-purple-200/30 to-pink-200/30 dark:from-purple-900/20 dark:to-pink-900/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-yellow-200/20 to-orange-200/20 dark:from-yellow-900/10 dark:to-orange-900/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="bg-gradient-to-r from-green-600 to-blue-600 text-white mb-4 px-4 py-1">
            <Sparkles className="w-4 h-4 mr-2" />
            Campus Life Gallery
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
            Life at Turath College
          </h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Experience our vibrant academic community where students embrace their cultural heritage 
            while pursuing excellence in education. Our campus celebrates the rich traditions of 
            Northern Nigeria while preparing students for successful careers.
          </p>
        </div>

        {/* Main Carousel */}
        <div 
          className="relative max-w-5xl mx-auto"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Flash overlay effect */}
          <div 
            className={`absolute inset-0 z-20 pointer-events-none rounded-2xl transition-all duration-300 ${
              isFlashing 
                ? 'bg-white/80 dark:bg-white/20 backdrop-blur-sm' 
                : 'bg-transparent'
            }`}
          />

          {/* Images Grid */}
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 transition-all duration-500 ${
            isFlashing 
              ? flashDirection === 'right' 
                ? 'translate-x-4 opacity-0' 
                : '-translate-x-4 opacity-0'
              : 'translate-x-0 opacity-100'
          }`}>
            {getDisplayedImages().map((image, idx) => {
              const IconComponent = image.icon
              const isActive = studentImages.indexOf(image) === activeIndex
              
              return (
                <Card 
                  key={`${image.src}-${idx}`}
                  className={`relative overflow-hidden group cursor-pointer transition-all duration-500 ${
                    isActive 
                      ? 'ring-4 ring-green-500 dark:ring-green-400 scale-105 z-10 shadow-2xl' 
                      : 'ring-2 ring-gray-200 dark:ring-gray-700 hover:ring-green-300 dark:hover:ring-green-600'
                  }`}
                  onClick={() => goToImage(studentImages.indexOf(image))}
                >
                  {/* Image */}
                  <div className={`relative aspect-square overflow-hidden`}>
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      className={`object-cover transition-all duration-700 ${
                        isActive 
                          ? 'scale-110' 
                          : 'scale-100 group-hover:scale-105'
                      }`}
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    
                    {/* Gradient overlay */}
                    <div className={`absolute inset-0 bg-gradient-to-t ${image.color} opacity-0 group-hover:opacity-30 transition-opacity duration-300`} />
                    
                    {/* Flash effect on active */}
                    {isActive && (
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                    )}
                  </div>

                  {/* Content overlay */}
                  <div className={`absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 via-black/50 to-transparent transition-all duration-300 ${
                    isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`p-2 rounded-full bg-gradient-to-r ${image.color}`}>
                        <IconComponent className="w-4 h-4 text-white" />
                      </div>
                      <h3 className="text-white font-semibold text-lg">{image.title}</h3>
                    </div>
                    <p className="text-gray-200 text-sm">{image.description}</p>
                  </div>

                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute top-4 right-4">
                      <Badge className={`bg-gradient-to-r ${image.color} text-white border-0 shadow-lg`}>
                        <Sparkles className="w-3 h-3 mr-1" />
                        Featured
                      </Badge>
                    </div>
                  )}
                </Card>
              )
            })}
          </div>

          {/* Navigation dots */}
          <div className="flex justify-center gap-2 mt-8">
            {studentImages.map((_, index) => (
              <button
                key={index}
                onClick={() => goToImage(index)}
                className={`transition-all duration-300 rounded-full ${
                  index === activeIndex 
                    ? 'w-8 h-3 bg-gradient-to-r from-green-500 to-blue-500' 
                    : 'w-3 h-3 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                }`}
                aria-label={`Go to image ${index + 1}`}
              />
            ))}
          </div>

          {/* Progress bar */}
          <div className="mt-4 max-w-md mx-auto">
            <div className="h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-1000 ease-linear"
                style={{ 
                  width: `${((activeIndex + 1) / studentImages.length) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom stats */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {[
            { label: 'Ilimi (Knowledge)', icon: '📚' },
            { label: 'Hikima (Wisdom)', icon: '🎓' },
            { label: 'Hadîn Kâi (Unity)', icon: '🤝' },
            { label: 'Aiki (Service)', icon: '🏫' }
          ].map((stat, idx) => (
            <div 
              key={idx}
              className="text-center p-4 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 hover:scale-105 transition-transform duration-300"
            >
              <span className="text-2xl">{stat.icon}</span>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-2">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Custom animations */}
      <style jsx global>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .animate-shimmer {
          animation: shimmer 2s ease-in-out infinite;
        }
      `}</style>
    </section>
  )
}
