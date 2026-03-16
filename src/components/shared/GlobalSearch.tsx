'use client'

import { useState, useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Search,
  X,
  User,
  CreditCard,
  FileText,
  Loader2,
  Users,
  DollarSign
} from 'lucide-react'

interface SearchResult {
  students: any[]
  payments: any[]
  applications: any[]
}

interface GlobalSearchProps {
  userType?: 'admin' | 'student'
  onResultClick?: (type: string, item: any) => void
}

export default function GlobalSearch({ userType = 'admin', onResultClick }: GlobalSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [totals, setTotals] = useState({ students: 0, payments: 0, applications: 0, total: 0 })
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length >= 2) {
        performSearch(query)
      } else {
        setResults(null)
        setTotals({ students: 0, payments: 0, applications: 0, total: 0 })
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  const performSearch = async (searchQuery: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`)
      const data = await response.json()
      if (response.ok) {
        setResults(data.results)
        setTotals(data.totals)
        setShowResults(true)
      }
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleResultClick = (type: string, item: any) => {
    setShowResults(false)
    setQuery('')
    onResultClick?.(type, item)
  }

  const getProgramBadge = (programType: string) => {
    const colors: Record<string, string> = {
      NCE: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      DIPLOMA: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      B_ED: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
      B_SC: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300'
    }
    return <Badge className={colors[programType] || colors.NCE}>{programType}</Badge>
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      approved: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      paid: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
    }
    return <Badge className={colors[status] || 'bg-gray-100 text-gray-800'}>{status}</Badge>
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div ref={searchRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setShowResults(true)}
          placeholder="Search students, payments, applications..."
          className="pl-10 pr-10 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
        />
        {loading ? (
          <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 animate-spin text-gray-400" />
        ) : query ? (
          <button
            onClick={() => {
              setQuery('')
              setResults(null)
              setShowResults(false)
            }}
            className="absolute right-3 top-1/2 transform -translate-y-1/2"
          >
            <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
          </button>
        ) : null}
      </div>

      {/* Results Dropdown */}
      {showResults && results && (
        <Card className="absolute top-full mt-2 w-full z-50 max-h-[400px] overflow-y-auto shadow-lg">
          <CardContent className="p-0">
            {/* Summary */}
            {totals.total > 0 && (
              <div className="flex items-center gap-4 px-4 py-2 border-b bg-gray-50 dark:bg-gray-800">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {totals.total} result{totals.total !== 1 ? 's' : ''} found
                </span>
                {totals.students > 0 && (
                  <span className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1">
                    <Users className="w-3 h-3" /> {totals.students} students
                  </span>
                )}
                {totals.payments > 0 && (
                  <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                    <DollarSign className="w-3 h-3" /> {totals.payments} payments
                  </span>
                )}
              </div>
            )}

            {/* Students */}
            {results.students?.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400 flex items-center gap-1">
                    <Users className="w-3 h-3" /> Students
                  </span>
                </div>
                {results.students.slice(0, 5).map((student: any) => (
                  <button
                    key={student.id}
                    onClick={() => handleResultClick('student', student)}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                  >
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={student.photoUrl} />
                      <AvatarFallback className="text-xs bg-green-100 text-green-700">
                        {getInitials(student.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium dark:text-white truncate">{student.fullName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {student.applicationNumber} {student.matricNumber && `• ${student.matricNumber}`}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {getProgramBadge(student.programType)}
                      {getStatusBadge(student.status)}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Payments */}
            {results.payments?.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400 flex items-center gap-1">
                    <CreditCard className="w-3 h-3" /> Payments
                  </span>
                </div>
                {results.payments.slice(0, 5).map((payment: any) => (
                  <button
                    key={payment.id}
                    onClick={() => handleResultClick('payment', payment)}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                      <CreditCard className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium dark:text-white truncate">
                        {payment.student?.fullName || 'Unknown'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {payment.invoiceId} • {payment.purpose}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm font-bold text-green-600">₦{payment.amount?.toLocaleString()}</span>
                      {getStatusBadge(payment.status)}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Applications */}
            {results.applications?.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400 flex items-center gap-1">
                    <FileText className="w-3 h-3" /> Pending Applications
                  </span>
                </div>
                {results.applications.slice(0, 5).map((app: any) => (
                  <button
                    key={app.id}
                    onClick={() => handleResultClick('application', app)}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                      <FileText className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium dark:text-white truncate">{app.fullName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {app.applicationNumber} • {app.course}
                      </p>
                    </div>
                    {getProgramBadge(app.programType)}
                  </button>
                ))}
              </div>
            )}

            {/* No Results */}
            {totals.total === 0 && (
              <div className="text-center py-8">
                <Search className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400">No results found for "{query}"</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
