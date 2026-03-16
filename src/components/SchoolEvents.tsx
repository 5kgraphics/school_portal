'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, MapPin, Users, ChevronRight, ArrowRight, Bell } from 'lucide-react'
import Link from 'next/link'

interface Event {
  id: number
  title: string
  date: string
  time: string
  location: string
  type: 'academic' | 'ceremony' | 'workshop' | 'deadline'
  description: string
  attendees?: string
}

const events: Event[] = [
  {
    id: 1,
    title: '2024/2025 Post-UTME Screening',
    date: 'March 15, 2025',
    time: '9:00 AM - 4:00 PM',
    location: 'Main Campus, Hall A',
    type: 'academic',
    description: 'Post-UTME screening exercise for all prospective students. Bring your JAMB result slip and credentials.',
    attendees: 'All Candidates'
  },
  {
    id: 2,
    title: 'New Students Orientation',
    date: 'April 1, 2025',
    time: '10:00 AM',
    location: 'College Auditorium',
    type: 'ceremony',
    description: 'Welcome ceremony and orientation program for newly admitted students.',
    attendees: 'Fresh Students'
  },
  {
    id: 3,
    title: 'Teaching Practice Workshop',
    date: 'March 20, 2025',
    time: '2:00 PM - 5:00 PM',
    location: 'Education Block, Room 201',
    type: 'workshop',
    description: 'Preparatory workshop for students going on teaching practice. Learn effective teaching methodologies.',
    attendees: '300 Level Students'
  },
  {
    id: 4,
    title: 'Application Deadline',
    date: 'March 31, 2025',
    time: '11:59 PM',
    location: 'Online Portal',
    type: 'deadline',
    description: 'Final deadline for 2024/2025 academic session applications. Ensure all documents are submitted.'
  },
  {
    id: 5,
    title: 'Career Fair 2025',
    date: 'April 15, 2025',
    time: '10:00 AM - 4:00 PM',
    location: 'Sports Complex',
    type: 'academic',
    description: 'Annual career fair featuring top employers from education sector and beyond.',
    attendees: 'All Students'
  },
  {
    id: 6,
    title: 'Graduation Ceremony',
    date: 'May 25, 2025',
    time: '10:00 AM',
    location: 'Main Campus Convocation Ground',
    type: 'ceremony',
    description: 'Convocation ceremony for graduating students from all programs.',
    attendees: 'Graduating Students'
  }
]

const getTypeStyles = (type: Event['type']) => {
  switch (type) {
    case 'academic':
      return {
        badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
        border: 'border-l-blue-500',
        icon: '📚'
      }
    case 'ceremony':
      return {
        badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
        border: 'border-l-purple-500',
        icon: '🎓'
      }
    case 'workshop':
      return {
        badge: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        border: 'border-l-green-500',
        icon: '🛠️'
      }
    case 'deadline':
      return {
        badge: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
        border: 'border-l-red-500',
        icon: '⏰'
      }
    default:
      return {
        badge: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
        border: 'border-l-gray-500',
        icon: '📅'
      }
  }
}

export default function SchoolEvents() {
  const [showAll, setShowAll] = useState(false)
  const displayedEvents = showAll ? events : events.slice(0, 4)

  return (
    <section id="events" className="py-16 bg-white dark:bg-gray-900">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 mb-3">
            <Calendar className="w-4 h-4 mr-2" />
            Upcoming Events
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
            School Calendar
          </h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Stay updated with important dates, events, and activities at Turath College of Education.
          </p>
        </div>

        {/* Events Grid */}
        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {displayedEvents.map((event, index) => {
            const styles = getTypeStyles(event.type)
            return (
              <Card
                key={event.id}
                className={`group relative overflow-hidden bg-white dark:bg-gray-800 border-l-4 ${styles.border} hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}
              >
                {/* Animated gradient on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                <CardContent className="p-6 relative z-10">
                  <div className="flex items-start gap-4">
                    {/* Date Card */}
                    <div className="flex-shrink-0 text-center bg-gradient-to-br from-green-600 to-green-700 text-white rounded-lg p-3 min-w-[70px] shadow-lg">
                      <div className="text-xs uppercase tracking-wide opacity-80">
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                      </div>
                      <div className="text-2xl font-bold">
                        {new Date(event.date).getDate()}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xl">{styles.icon}</span>
                        <Badge className={styles.badge}>
                          {event.type.toUpperCase()}
                        </Badge>
                      </div>
                      
                      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                        {event.title}
                      </h3>
                      
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
                        {event.description}
                      </p>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {event.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {event.location}
                        </span>
                        {event.attendees && (
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {event.attendees}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* View All Button */}
        {!showAll && events.length > 4 && (
          <div className="text-center mt-8">
            <button
              onClick={() => setShowAll(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full hover:bg-green-200 dark:hover:bg-green-800 transition-colors font-medium"
            >
              View All Events
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Subscribe to Calendar */}
        <div className="mt-12 max-w-2xl mx-auto">
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-gray-800 dark:to-gray-700 border-0 shadow-lg">
            <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-full bg-green-100 dark:bg-green-800">
                  <Bell className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div className="text-center md:text-left">
                  <h4 className="font-semibold text-gray-800 dark:text-white">Never miss an event</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Subscribe to our calendar for updates</p>
                </div>
              </div>
              <Link href="/apply">
                <button className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-full transition-colors font-medium shadow-lg hover:shadow-xl">
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
