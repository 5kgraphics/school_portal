'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  CreditCard,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Download,
  AlertCircle,
  Users,
  Calendar
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface IDCard {
  id: string
  cardNumber: string
  status: string
  isPrinted: boolean
  printedAt: string | null
  issueDate: string
  expiryDate: string | null
  createdAt: string
}

interface StudentIDCardProps {
  studentId: string
  studentStatus: string
  studentData?: {
    fullName: string
    matricNumber: string | null
    applicationNumber: string
    programType: string
    course: string
    currentLevel: string | null
  }
}

export default function StudentIDCard({ studentId, studentStatus, studentData }: StudentIDCardProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [idCard, setIdCard] = useState<IDCard | null>(null)

  useEffect(() => {
    fetchIDCard()
  }, [studentId])

  const fetchIDCard = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/id-cards?studentId=${studentId}`)
      const data = await response.json()
      
      if (response.ok) {
        setIdCard(data.idCard)
      }
    } catch (error) {
      console.error('Failed to fetch ID card:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>
      case 'expired':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"><XCircle className="w-3 h-3 mr-1" />Expired</Badge>
      case 'lost':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"><AlertCircle className="w-3 h-3 mr-1" />Lost</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  if (studentStatus !== 'approved') {
    return (
      <Alert className="bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800">
        <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
        <AlertDescription className="text-yellow-700 dark:text-yellow-300">
          ID card is only available to approved students. Please wait for your application to be approved.
        </AlertDescription>
      </Alert>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    )
  }

  if (!idCard) {
    return (
      <div className="text-center py-12">
        <CreditCard className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
        <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">No ID Card Yet</h3>
        <p className="text-gray-500 dark:text-gray-400 mb-4">
          Your ID card has not been generated yet. Please contact the admin office.
        </p>
        <Button onClick={fetchIDCard} variant="outline" className="dark:border-gray-600">
          <Clock className="w-4 h-4 mr-2" />
          Check Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* ID Card Preview */}
      <div className="bg-gradient-to-br from-green-800 to-green-600 dark:from-green-900 dark:to-green-700 rounded-xl p-6 text-white shadow-xl">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="font-bold text-2xl">TURATH COLLEGE</h3>
            <p className="text-sm text-green-200">of Education, Kano</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-green-200">Card No.</p>
            <p className="font-mono font-bold text-lg">{idCard.cardNumber}</p>
          </div>
        </div>
        
        <div className="flex gap-6 items-center">
          <div className="w-28 h-32 bg-white/20 rounded-lg flex items-center justify-center border-2 border-white/30">
            <Users className="w-14 h-14 text-white/60" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-2xl mb-1">{studentData?.fullName || 'Student Name'}</p>
            <p className="text-lg text-green-200 mb-3">{studentData?.matricNumber || 'Matric Number'}</p>
            <div className="space-y-1">
              <p className="text-sm">{studentData?.course || 'Course'}</p>
              <p className="text-xs text-green-200">{studentData?.currentLevel || 'Level'} | {studentData?.programType || 'Program'}</p>
            </div>
          </div>
        </div>
        
        <div className="mt-6 pt-4 border-t border-white/20 text-sm text-green-200">
          <div className="flex justify-between">
            <span>Issue Date: {new Date(idCard.issueDate).toLocaleDateString()}</span>
            <span>Expires: {idCard.expiryDate ? new Date(idCard.expiryDate).toLocaleDateString() : 'N/A'}</span>
          </div>
        </div>
      </div>

      {/* Card Status Info */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Card Status</p>
                  {getStatusBadge(idCard.status)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Print Status</p>
                  <p className="font-semibold dark:text-white">
                    {idCard.isPrinted ? 'Printed' : 'Pending Print'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Card Details */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">ID Card Details</CardTitle>
          <CardDescription className="dark:text-gray-400">Your student identification card information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Card Number</p>
                <p className="font-mono font-semibold dark:text-white">{idCard.cardNumber}</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Issue Date</p>
                <p className="font-semibold dark:text-white">{new Date(idCard.issueDate).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Expiry Date</p>
                <p className="font-semibold dark:text-white">
                  {idCard.expiryDate ? new Date(idCard.expiryDate).toLocaleDateString() : 'Not Set'}
                </p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Printed On</p>
                <p className="font-semibold dark:text-white">
                  {idCard.printedAt ? new Date(idCard.printedAt).toLocaleDateString() : 'Not yet printed'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-center">
        <Button 
          className="bg-green-700 hover:bg-green-800"
          onClick={() => {
            toast({
              title: 'Download Started',
              description: 'Your ID card is being prepared for download...'
            })
          }}
        >
          <Download className="w-4 h-4 mr-2" />
          Download ID Card
        </Button>
      </div>
    </div>
  )
}
