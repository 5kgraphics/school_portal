'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  CreditCard,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Eye,
  Search,
  RefreshCw,
  Printer,
  AlertCircle,
  Users,
  CheckSquare,
  XOctagon,
  HelpCircle
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface IDCard {
  id: string
  cardNumber: string
  status: string
  isPrinted: boolean
  printedAt: string | null
  printedBy: string | null
  issueDate: string
  expiryDate: string | null
  createdAt: string
  student: {
    id: string
    fullName: string
    matricNumber: string | null
    applicationNumber: string
    programType: string
    course: string
    currentLevel: string | null
    status: string
  }
}

interface Statistics {
  total: number
  active: number
  expired: number
  lost: number
  printed: number
  unprinted: number
  studentsWithoutCards: number
}

export default function IDCardManager() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [cards, setCards] = useState<IDCard[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCard, setSelectedCard] = useState<IDCard | null>(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [printing, setPrinting] = useState(false)

  useEffect(() => {
    fetchCards()
  }, [])

  const fetchCards = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/id-cards')
      const data = await response.json()
      
      if (response.ok) {
        setCards(data.cards || [])
        setStatistics(data.statistics)
      }
    } catch (error) {
      console.error('Failed to fetch ID cards:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch ID cards',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateAll = async () => {
    if (!confirm('This will generate ID cards for all approved students without cards. Continue?')) {
      return
    }

    setGenerating(true)
    try {
      const response = await fetch('/api/id-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ generateForAll: true })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate ID cards')
      }

      toast({
        title: 'Success',
        description: data.message
      })
      fetchCards()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate ID cards',
        variant: 'destructive'
      })
    } finally {
      setGenerating(false)
    }
  }

  const handleMarkPrinted = async (cardId: string) => {
    setPrinting(true)
    try {
      const response = await fetch('/api/id-cards', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId,
          isPrinted: true,
          printedBy: 'admin'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update ID card')
      }

      toast({
        title: 'Success',
        description: 'ID card marked as printed'
      })
      fetchCards()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update ID card',
        variant: 'destructive'
      })
    } finally {
      setPrinting(false)
    }
  }

  const openDetailsDialog = (card: IDCard) => {
    setSelectedCard(card)
    setShowDetailsDialog(true)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>
      case 'expired':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"><XCircle className="w-3 h-3 mr-1" />Expired</Badge>
      case 'lost':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"><AlertCircle className="w-3 h-3 mr-1" />Lost</Badge>
      case 'replaced':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"><RefreshCw className="w-3 h-3 mr-1" />Replaced</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getProgramTypeBadge = (programType: string) => {
    switch (programType) {
      case 'NCE':
        return <Badge className="bg-blue-100 text-blue-800">NCE</Badge>
      case 'DIPLOMA':
        return <Badge className="bg-purple-100 text-purple-800">Diploma</Badge>
      case 'B_ED':
        return <Badge className="bg-indigo-100 text-indigo-800">B.Ed</Badge>
      case 'B_SC':
        return <Badge className="bg-teal-100 text-teal-800">B.Sc</Badge>
      default:
        return <Badge>{programType}</Badge>
    }
  }

  const filteredCards = cards.filter(card => {
    const matchesSearch = 
      card.student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      card.cardNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (card.student.matricNumber?.toLowerCase().includes(searchTerm.toLowerCase()))
    return matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Cards</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{statistics?.total || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Active</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-400">{statistics?.active || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30 border-red-200 dark:border-red-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-red-200 dark:bg-red-800 rounded-lg flex items-center justify-center">
                <XCircle className="w-4 h-4 text-red-700 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Expired</p>
                <p className="text-lg font-bold text-red-700 dark:text-red-400">{statistics?.expired || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-gray-800 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-yellow-200 dark:bg-yellow-800 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-4 h-4 text-yellow-700 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Lost</p>
                <p className="text-lg font-bold text-yellow-700 dark:text-yellow-400">{statistics?.lost || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-emerald-900/30 border-emerald-200 dark:border-emerald-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-200 dark:bg-emerald-800 rounded-lg flex items-center justify-center">
                <Printer className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Printed</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{statistics?.printed || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-800 dark:to-orange-900/30 border-orange-200 dark:border-orange-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-200 dark:bg-orange-800 rounded-lg flex items-center justify-center">
                <Clock className="w-4 h-4 text-orange-700 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Unprinted</p>
                <p className="text-lg font-bold text-orange-700 dark:text-orange-400">{statistics?.unprinted || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                <Users className="w-4 h-4 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">No Card</p>
                <p className="text-lg font-bold text-purple-700 dark:text-purple-400">{statistics?.studentsWithoutCards || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by name, card number, or matric number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 dark:bg-gray-800 dark:border-gray-700"
          />
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchCards} variant="outline" className="dark:border-gray-700">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={handleGenerateAll} 
            disabled={generating}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4 mr-2" />
                Generate ID Cards ({statistics?.studentsWithoutCards || 0})
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Students without cards alert */}
      {(statistics?.studentsWithoutCards || 0) > 0 && (
        <Alert className="bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800">
          <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
          <AlertDescription className="text-yellow-700 dark:text-yellow-300">
            <strong>{statistics?.studentsWithoutCards}</strong> approved students don&apos;t have ID cards yet. 
            Click &quot;Generate ID Cards&quot; to create cards for them.
          </AlertDescription>
        </Alert>
      )}

      {/* ID Cards Table */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">Student ID Cards</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Manage and print student ID cards
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : filteredCards.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <CreditCard className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No ID cards found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Card Number</TableHead>
                    <TableHead className="dark:text-gray-300">Student</TableHead>
                    <TableHead className="dark:text-gray-300">Program</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Printed</TableHead>
                    <TableHead className="dark:text-gray-300">Issue Date</TableHead>
                    <TableHead className="dark:text-gray-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCards.map((card) => (
                    <TableRow key={card.id} className="dark:border-gray-700">
                      <TableCell className="font-mono text-sm dark:text-gray-300">
                        {card.cardNumber}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{card.student.fullName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {card.student.matricNumber || card.student.applicationNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getProgramTypeBadge(card.student.programType)}
                          <span className="text-xs dark:text-gray-300">{card.student.course}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(card.status)}</TableCell>
                      <TableCell>
                        {card.isPrinted ? (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            <CheckCircle className="w-3 h-3 mr-1" />Yes
                          </Badge>
                        ) : (
                          <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
                            <Clock className="w-3 h-3 mr-1" />No
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm dark:text-gray-300">
                        {new Date(card.issueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openDetailsDialog(card)}
                            className="dark:border-gray-600"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {!card.isPrinted && (
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleMarkPrinted(card.id)}
                              disabled={printing}
                            >
                              <Printer className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>ID Card Details</DialogTitle>
          </DialogHeader>
          
          {selectedCard && (
            <div className="space-y-4">
              {/* Card Preview */}
              <div className="bg-gradient-to-br from-blue-800 to-blue-600 dark:from-blue-900 dark:to-blue-700 rounded-lg p-4 text-white">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">TURATH COLLEGE</h3>
                    <p className="text-xs text-blue-200">of Education, Kano</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-blue-200">Card No.</p>
                    <p className="font-mono font-bold">{selectedCard.cardNumber}</p>
                  </div>
                </div>
                
                <div className="flex gap-4 items-center">
                  <div className="w-20 h-24 bg-white/20 rounded flex items-center justify-center">
                    <Users className="w-10 h-10 text-white/60" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-xl">{selectedCard.student.fullName}</p>
                    <p className="text-sm text-blue-200">{selectedCard.student.matricNumber || 'Not Assigned'}</p>
                    <p className="text-xs mt-2">{selectedCard.student.course}</p>
                    <p className="text-xs text-blue-200">{selectedCard.student.currentLevel || 'N/A'}</p>
                  </div>
                </div>
                
                <div className="mt-4 pt-2 border-t border-white/20 text-xs text-blue-200">
                  <div className="flex justify-between">
                    <span>Issue: {new Date(selectedCard.issueDate).toLocaleDateString()}</span>
                    <span>Expires: {selectedCard.expiryDate ? new Date(selectedCard.expiryDate).toLocaleDateString() : 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Card Information */}
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-semibold mb-3 dark:text-white">Card Information</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Card Number</p>
                    <p className="font-mono dark:text-white">{selectedCard.cardNumber}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Status</p>
                    {getStatusBadge(selectedCard.status)}
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Issue Date</p>
                    <p className="dark:text-white">{new Date(selectedCard.issueDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Expiry Date</p>
                    <p className="dark:text-white">{selectedCard.expiryDate ? new Date(selectedCard.expiryDate).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Printed</p>
                    <p className="dark:text-white">{selectedCard.isPrinted ? 'Yes' : 'No'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Printed At</p>
                    <p className="dark:text-white">{selectedCard.printedAt ? new Date(selectedCard.printedAt).toLocaleDateString() : 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Student Information */}
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-semibold mb-3 dark:text-white">Student Information</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Full Name</p>
                    <p className="dark:text-white">{selectedCard.student.fullName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Matric Number</p>
                    <p className="dark:text-white">{selectedCard.student.matricNumber || 'Not Assigned'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Program</p>
                    {getProgramTypeBadge(selectedCard.student.programType)}
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Course</p>
                    <p className="dark:text-white">{selectedCard.student.course}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Level</p>
                    <p className="dark:text-white">{selectedCard.student.currentLevel || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Student Status</p>
                    <p className="dark:text-white capitalize">{selectedCard.student.status}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
