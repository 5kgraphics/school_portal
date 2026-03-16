'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, Calendar, AlertCircle } from 'lucide-react'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export default function AdmissionCountdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  })
  const [isUrgent, setIsUrgent] = useState(false)

  useEffect(() => {
    // Set deadline to March 31, 2025
    const deadline = new Date('2025-03-31T23:59:59').getTime()

    const calculateTimeLeft = () => {
      const now = new Date().getTime()
      const difference = deadline - now

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24))
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((difference % (1000 * 60)) / 1000)

        setTimeLeft({ days, hours, minutes, seconds })
        setIsUrgent(days <= 30)
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
      }
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(timer)
  }, [])

  const timeUnits = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds }
  ]

  return (
    <Card className={`relative overflow-hidden ${
      isUrgent 
        ? 'bg-gradient-to-r from-red-600 via-red-500 to-orange-500' 
        : 'bg-gradient-to-r from-green-700 via-green-600 to-emerald-500'
    } text-white shadow-2xl`}>
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxIiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiLz48L3N2Zz4=')] opacity-50" />
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
      </div>

      <div className="relative z-10 p-6 md:p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-full ${isUrgent ? 'bg-white/20' : 'bg-white/10'}`}>
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl md:text-2xl font-bold">Admission Deadline</h3>
              <p className="text-white/80 text-sm">2024/2025 Academic Session</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isUrgent && (
              <Badge className="bg-white text-red-600 animate-pulse font-semibold">
                <AlertCircle className="w-3 h-3 mr-1" />
                Urgent
              </Badge>
            )}
            <Badge className="bg-white/20 text-white border-white/30">
              <Calendar className="w-3 h-3 mr-1" />
              March 31, 2025
            </Badge>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="grid grid-cols-4 gap-3 md:gap-6">
          {timeUnits.map((unit, index) => (
            <div key={unit.label} className="text-center">
              <div className="relative">
                <div className={`text-3xl md:text-5xl lg:text-6xl font-bold transition-all duration-300 ${
                  unit.value === 0 ? 'opacity-50' : 'opacity-100'
                }`}>
                  {String(unit.value).padStart(2, '0')}
                </div>
                {/* Pulse effect for seconds */}
                {index === 3 && (
                  <div className="absolute inset-0 rounded-lg bg-white/10 animate-ping" />
                )}
              </div>
              <div className="text-xs md:text-sm text-white/70 mt-1 uppercase tracking-wider">
                {unit.label}
              </div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="mt-6">
          <div className="flex justify-between text-sm text-white/70 mb-2">
            <span>Application Period</span>
            <span>Deadline</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${
                isUrgent 
                  ? 'bg-gradient-to-r from-yellow-400 to-red-400' 
                  : 'bg-gradient-to-r from-yellow-400 to-green-400'
              }`}
              style={{ 
                width: `${Math.max(0, Math.min(100, 
                  ((30 - timeLeft.days) / 30) * 100
                ))}%` 
              }}
            />
          </div>
        </div>
      </div>
    </Card>
  )
}
