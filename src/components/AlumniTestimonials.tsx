'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Quote, Star, ChevronLeft, ChevronRight, GraduationCap, Briefcase, MapPin } from 'lucide-react'
import Image from 'next/image'

interface Alumni {
  id: number
  name: string
  graduationYear: string
  program: string
  currentRole: string
  location: string
  testimonial: string
  image: string
  rating: number
}

const alumniData: Alumni[] = [
  {
    id: 1,
    name: 'Amina Abdullahi',
    graduationYear: '2019',
    program: 'Biology Education',
    currentRole: 'Senior Science Teacher',
    location: 'Kano State',
    testimonial: 'Turath College gave me the foundation I needed to excel in my teaching career. The practical training and mentorship I received prepared me for the real challenges of education.',
    image: '/images/students/graduation-students.png',
    rating: 5
  },
  {
    id: 2,
    name: 'Ibrahim Musa',
    graduationYear: '2020',
    program: 'Computer Science Education',
    currentRole: 'EdTech Specialist',
    location: 'Abuja',
    testimonial: 'The computer education program at Turath is exceptional. I gained both technical skills and pedagogical knowledge that made me stand out in the job market.',
    image: '/images/students/computer-lab-students.png',
    rating: 5
  },
  {
    id: 3,
    name: 'Fatima Yusuf',
    graduationYear: '2018',
    program: 'English Language Education',
    currentRole: 'School Principal',
    location: 'Kaduna State',
    testimonial: 'My years at Turath College were transformative. The supportive faculty and comprehensive curriculum shaped me into the educational leader I am today.',
    image: '/images/students/classroom-students.png',
    rating: 5
  },
  {
    id: 4,
    name: 'Ahmed Hassan',
    graduationYear: '2021',
    program: 'Mathematics Education',
    currentRole: 'Education Consultant',
    location: 'Lagos',
    testimonial: 'Turath College equipped me with problem-solving skills and a passion for education that continues to drive my career in educational consulting.',
    image: '/images/students/library-students.png',
    rating: 5
  },
  {
    id: 5,
    name: 'Maryam Garba',
    graduationYear: '2017',
    program: 'Islamic Studies Education',
    currentRole: 'Curriculum Developer',
    location: 'Kano State',
    testimonial: 'The values and knowledge I acquired at Turath College continue to guide me. The institution instilled in me a deep commitment to educational excellence.',
    image: '/images/students/discussion-students.png',
    rating: 5
  }
]

export default function AlumniTestimonials() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const nextSlide = () => {
    if (isAnimating) return
    setIsAnimating(true)
    setActiveIndex((prev) => (prev + 1) % alumniData.length)
    setTimeout(() => setIsAnimating(false), 500)
  }

  const prevSlide = () => {
    if (isAnimating) return
    setIsAnimating(true)
    setActiveIndex((prev) => (prev - 1 + alumniData.length) % alumniData.length)
    setTimeout(() => setIsAnimating(false), 500)
  }

  useEffect(() => {
    const interval = setInterval(nextSlide, 6000)
    return () => clearInterval(interval)
  }, [])

  const activeAlumni = alumniData[activeIndex]

  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 overflow-hidden relative">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-100 dark:bg-green-900/20 rounded-full blur-3xl opacity-50" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-100 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="bg-gradient-to-r from-green-600 to-blue-600 text-white mb-4">
            <GraduationCap className="w-4 h-4 mr-2" />
            Alumni Success Stories
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
            Where Are They Now?
          </h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Our graduates are making significant contributions to education across Nigeria and beyond. 
            Hear from our successful alumni about their Turath College experience.
          </p>
        </div>

        {/* Main Testimonial Card */}
        <div className="max-w-4xl mx-auto">
          <Card className={`relative overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-2 border-green-100 dark:border-green-800 shadow-2xl transition-all duration-500 ${
            isAnimating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
          }`}>
            {/* Quote icon */}
            <div className="absolute top-6 left-6 text-green-500/20">
              <Quote className="w-16 h-16" />
            </div>

            <CardContent className="p-8 md:p-12">
              <div className="flex flex-col md:flex-row gap-8">
                {/* Alumni Image */}
                <div className="flex-shrink-0">
                  <div className="relative w-32 h-32 md:w-40 md:h-40 mx-auto md:mx-0">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-green-400 to-blue-500 p-1">
                      <div className="w-full h-full rounded-full overflow-hidden relative">
                        <Image
                          src={activeAlumni.image}
                          alt={activeAlumni.name}
                          fill
                          className="object-cover"
                          sizes="160px"
                        />
                      </div>
                    </div>
                    {/* Year badge */}
                    <Badge className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-green-600 text-white">
                      Class of {activeAlumni.graduationYear}
                    </Badge>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 text-center md:text-left">
                  {/* Rating */}
                  <div className="flex justify-center md:justify-start gap-1 mb-4">
                    {[...Array(activeAlumni.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>

                  {/* Testimonial */}
                  <blockquote className="text-lg md:text-xl text-gray-700 dark:text-gray-200 mb-6 italic leading-relaxed">
                    &ldquo;{activeAlumni.testimonial}&rdquo;
                  </blockquote>

                  {/* Alumni Info */}
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                      {activeAlumni.name}
                    </h3>
                    <p className="text-green-600 dark:text-green-400 font-medium">
                      {activeAlumni.program}
                    </p>
                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <span className="flex items-center justify-center md:justify-start gap-1">
                        <Briefcase className="w-4 h-4" />
                        {activeAlumni.currentRole}
                      </span>
                      <span className="hidden md:inline">•</span>
                      <span className="flex items-center justify-center md:justify-start gap-1">
                        <MapPin className="w-4 h-4" />
                        {activeAlumni.location}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-6 mt-8">
            {/* Previous Button */}
            <button
              onClick={prevSlide}
              className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl hover:bg-green-50 dark:hover:bg-green-900/30 transition-all duration-300 border border-gray-200 dark:border-gray-700"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>

            {/* Dots */}
            <div className="flex gap-2">
              {alumniData.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (!isAnimating) {
                      setIsAnimating(true)
                      setActiveIndex(idx)
                      setTimeout(() => setIsAnimating(false), 500)
                    }
                  }}
                  className={`transition-all duration-300 rounded-full ${
                    idx === activeIndex 
                      ? 'w-8 h-3 bg-gradient-to-r from-green-500 to-blue-500' 
                      : 'w-3 h-3 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                  }`}
                  aria-label={`Go to testimonial ${idx + 1}`}
                />
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={nextSlide}
              className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl hover:bg-green-50 dark:hover:bg-green-900/30 transition-all duration-300 border border-gray-200 dark:border-gray-700"
              aria-label="Next testimonial"
            >
              <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
          </div>
        </div>

        {/* Alumni Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {[
            { value: '95%', label: 'Employment Rate' },
            { value: '500+', label: 'Schools Represented' },
            { value: '36', label: 'States Covered' },
            { value: '15+', label: 'Countries Worldwide' }
          ].map((stat, idx) => (
            <div key={idx} className="text-center p-4 rounded-xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
              <div className="text-2xl md:text-3xl font-bold text-green-600 dark:text-green-400">{stat.value}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
