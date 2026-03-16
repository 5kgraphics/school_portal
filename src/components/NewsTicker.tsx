'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { GraduationCap, BookOpen, Trophy, Calendar, Bell, ChevronRight } from 'lucide-react'
import Image from 'next/image'

interface Announcement {
  id: number
  title: string
  type: 'admission' | 'event' | 'deadline' | 'general'
  date: string
  isNew: boolean
}

const announcements: Announcement[] = [
  { id: 1, title: '2024/2025 Admission Now Open - Apply Today!', type: 'admission', date: 'Now Open', isNew: true },
  { id: 2, title: 'Post-UTME Screening Schedule Released', type: 'event', date: 'March 15, 2024', isNew: true },
  { id: 3, title: 'Application Deadline Extended to March 31st', type: 'deadline', date: 'March 31, 2024', isNew: false },
  { id: 4, title: 'New Computer Science Education Program Launched', type: 'general', date: 'Recent', isNew: true },
  { id: 5, title: 'Scholarship Opportunities Available', type: 'general', date: 'Ongoing', isNew: false },
]

const floatingAvatars = [
  { src: '/images/students/library-students.png', alt: 'Student 1', delay: 0 },
  { src: '/images/students/classroom-students.png', alt: 'Student 2', delay: 1 },
  { src: '/images/students/campus-students.png', alt: 'Student 3', delay: 2 },
]

export default function NewsTicker() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setIsVisible(false)
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % announcements.length)
        setIsVisible(true)
      }, 500)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const getTypeStyles = (type: Announcement['type']) => {
    switch (type) {
      case 'admission':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'event':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'deadline':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
    }
  }

  const announcement = announcements[currentIndex]

  return (
    <div className="bg-gradient-to-r from-green-700 via-green-600 to-green-700 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 text-white py-3 relative overflow-hidden">
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC40Ij48cGF0aCBkPSJNMzYgMzRoLTJ2Mmgydi0yem0tMi0yaC0ydjJoMnYtMnptLTItNGgtMnYyaDJ2LTJ6bTQgMGgtMnYyaDJ2LTJ6bTIgMGgtMnYyaDJ2LTJ6bTAgNGgtMnYyaDJ2LTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] animate-scroll" />
      </div>

      <div className="container mx-auto px-4 flex items-center gap-4 relative z-10">
        {/* Bell Icon with pulse */}
        <div className="flex-shrink-0 relative">
          <Bell className="w-6 h-6 text-yellow-400 animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
        </div>

        {/* Badge */}
        <Badge className={`${getTypeStyles(announcement.type)} flex-shrink-0 font-medium`}>
          {announcement.type.toUpperCase()}
        </Badge>

        {/* Announcement Text */}
        <div className="flex-1 overflow-hidden">
          <p 
            className={`font-medium transition-all duration-500 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
            }`}
          >
            {announcement.title}
            {announcement.isNew && (
              <Badge className="ml-2 bg-yellow-500 text-black text-xs animate-bounce">NEW</Badge>
            )}
          </p>
        </div>

        {/* Date */}
        <div className="hidden md:flex items-center gap-2 text-green-200 dark:text-gray-300 text-sm">
          <Calendar className="w-4 h-4" />
          <span>{announcement.date}</span>
        </div>

        {/* Navigation dots */}
        <div className="hidden sm:flex gap-1.5">
          {announcements.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setIsVisible(false)
                setTimeout(() => {
                  setCurrentIndex(idx)
                  setIsVisible(true)
                }, 300)
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex 
                  ? 'bg-yellow-400 w-4' 
                  : 'bg-white/40 hover:bg-white/60'
              }`}
              aria-label={`Go to announcement ${idx + 1}`}
            />
          ))}
        </div>

        {/* View All Link */}
        <a 
          href="#announcements" 
          className="hidden lg:flex items-center gap-1 text-yellow-400 hover:text-yellow-300 transition text-sm font-medium"
        >
          View All <ChevronRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  )
}

// Floating Student Avatars Component
export function FloatingStudentAvatars() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {floatingAvatars.map((avatar, index) => (
        <div
          key={index}
          className="absolute animate-float"
          style={{
            animationDelay: `${avatar.delay}s`,
            left: `${20 + index * 30}%`,
            top: `${20 + (index % 2) * 40}%`,
          }}
        >
          <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-2 border-white/30 shadow-lg">
            <Image
              src={avatar.src}
              alt={avatar.alt}
              fill
              className="object-cover"
              sizes="80px"
            />
          </div>
        </div>
      ))}
    </div>
  )
}

// Quick Info Cards Component
export function QuickInfoCards() {
  const cards = [
    {
      icon: GraduationCap,
      title: 'NCE Programs',
      value: '20+',
      color: 'from-green-500 to-emerald-600',
      description: 'Accredited programs'
    },
    {
      icon: BookOpen,
      title: 'B.Ed Programs',
      value: '15+',
      color: 'from-blue-500 to-indigo-600',
      description: 'Degree programs'
    },
    {
      icon: Trophy,
      title: 'Graduates',
      value: '50K+',
      color: 'from-yellow-500 to-orange-600',
      description: 'Successful alumni'
    },
    {
      icon: Calendar,
      title: 'Session',
      value: '2024/25',
      color: 'from-purple-500 to-pink-600',
      description: 'Current session'
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 -mt-12 relative z-20 mb-8">
      {cards.map((card, index) => (
        <Card 
          key={index}
          className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 group overflow-hidden"
        >
          <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
          <div className="p-4 md:p-6 text-center relative">
            <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
              <card.icon className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white group-hover:scale-105 transition-transform">
              {card.value}
            </div>
            <div className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-1">
              {card.title}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {card.description}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
