'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Switch } from '@/components/ui/switch'
import {
  Settings,
  Lock,
  Unlock,
  Loader2,
  Calendar,
  DollarSign,
  Save,
  Clock,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface AdmissionSettings {
  id: string
  isAdmissionOpen: boolean
  currentSession: string
  currentSemester: string
  admissionStartDate: string | null
  admissionEndDate: string | null
  registrationStartDate: string | null
  registrationEndDate: string | null
  applicationFeeAmount: number
  semesterRegFeeAmount: number
  acceptanceFeeAmount: number
  admissionClosedMessage: string | null
  updatedAt: string
}

interface AdmissionControlProps {
  adminId: string
}

export function AdmissionControl({ adminId }: AdmissionControlProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState<AdmissionSettings | null>(null)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admission-settings')
      const data = await response.json()
      setSettings(data.settings)
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch settings', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleToggleAdmission = async (open: boolean) => {
    if (!confirm(`Are you sure you want to ${open ? 'open' : 'close'} admission?`)) {
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/admission-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: open ? 'open' : 'close',
          adminId
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update')
      }

      setSettings(data.settings)
      toast({ 
        title: 'Success', 
        description: `Admission ${open ? 'opened' : 'closed'} successfully` 
      })
    } catch (error) {
      toast({ 
        title: 'Error', 
        description: error instanceof Error ? error.message : 'Failed to update', 
        variant: 'destructive' 
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!settings) return

    setSaving(true)
    try {
      const response = await fetch('/api/admission-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...settings,
          adminId
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save')
      }

      setSettings(data.settings)
      toast({ title: 'Success', description: 'Settings saved successfully' })
    } catch (error) {
      toast({ 
        title: 'Error', 
        description: error instanceof Error ? error.message : 'Failed to save', 
        variant: 'destructive' 
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-700" />
      </div>
    )
  }

  if (!settings) {
    return (
      <Alert>
        <AlertCircle className="w-4 h-4" />
        <AlertDescription>Failed to load admission settings</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      {/* Admission Status Card */}
      <Card className={`border-2 ${settings.isAdmissionOpen ? 'border-green-500' : 'border-red-500'}`}>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Admission Status
            </span>
            <Badge className={settings.isAdmissionOpen ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
              {settings.isAdmissionOpen ? (
                <><Unlock className="w-3 h-3 mr-1" />Open</>
              ) : (
                <><Lock className="w-3 h-3 mr-1" />Closed</>
              )}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">
                Admission is currently <strong>{settings.isAdmissionOpen ? 'OPEN' : 'CLOSED'}</strong>
              </p>
              <p className="text-sm text-gray-500">
                {settings.isAdmissionOpen 
                  ? 'New applications are being accepted' 
                  : 'No new applications can be submitted'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant={settings.isAdmissionOpen ? 'outline' : 'default'}
                className={settings.isAdmissionOpen ? '' : 'bg-green-700 hover:bg-green-800'}
                onClick={() => handleToggleAdmission(true)}
                disabled={saving || settings.isAdmissionOpen}
              >
                <Unlock className="w-4 h-4 mr-2" />
                Open
              </Button>
              <Button
                variant={!settings.isAdmissionOpen ? 'outline' : 'destructive'}
                onClick={() => handleToggleAdmission(false)}
                disabled={saving || !settings.isAdmissionOpen}
              >
                <Lock className="w-4 h-4 mr-2" />
                Close
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings Form */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Academic Session
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Current Session</Label>
                <Input
                  value={settings.currentSession}
                  onChange={(e) => setSettings({ ...settings, currentSession: e.target.value })}
                  placeholder="e.g., 2024/2025"
                />
              </div>
              <div className="space-y-2">
                <Label>Current Semester</Label>
                <select
                  value={settings.currentSemester}
                  onChange={(e) => setSettings({ ...settings, currentSemester: e.target.value })}
                  className="w-full border rounded-md px-3 py-2"
                >
                  <option value="1st Semester">1st Semester</option>
                  <option value="2nd Semester">2nd Semester</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Admission Start Date</Label>
                <Input
                  type="date"
                  value={settings.admissionStartDate ? settings.admissionStartDate.split('T')[0] : ''}
                  onChange={(e) => setSettings({ ...settings, admissionStartDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Admission End Date</Label>
                <Input
                  type="date"
                  value={settings.admissionEndDate ? settings.admissionEndDate.split('T')[0] : ''}
                  onChange={(e) => setSettings({ ...settings, admissionEndDate: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Registration Start Date</Label>
                <Input
                  type="date"
                  value={settings.registrationStartDate ? settings.registrationStartDate.split('T')[0] : ''}
                  onChange={(e) => setSettings({ ...settings, registrationStartDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Registration End Date</Label>
                <Input
                  type="date"
                  value={settings.registrationEndDate ? settings.registrationEndDate.split('T')[0] : ''}
                  onChange={(e) => setSettings({ ...settings, registrationEndDate: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Fee Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Application Fee (₦)</Label>
                <Input
                  type="number"
                  value={settings.applicationFeeAmount}
                  onChange={(e) => setSettings({ ...settings, applicationFeeAmount: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Semester Registration Fee (₦)</Label>
                <Input
                  type="number"
                  value={settings.semesterRegFeeAmount}
                  onChange={(e) => setSettings({ ...settings, semesterRegFeeAmount: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Acceptance Fee (₦)</Label>
                <Input
                  type="number"
                  value={settings.acceptanceFeeAmount}
                  onChange={(e) => setSettings({ ...settings, acceptanceFeeAmount: parseFloat(e.target.value) })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Closed Admission Message</CardTitle>
            <CardDescription>
              This message will be displayed when admission is closed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <textarea
              value={settings.admissionClosedMessage || ''}
              onChange={(e) => setSettings({ ...settings, admissionClosedMessage: e.target.value })}
              placeholder="Admission is currently closed. Please check back later."
              className="w-full border rounded-md p-3 min-h-[100px]"
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving} className="bg-blue-700 hover:bg-blue-800">
            {saving ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
            ) : (
              <><Save className="w-4 h-4 mr-2" />Save Settings</>
            )}
          </Button>
        </div>
      </form>

      <div className="text-sm text-gray-500 flex items-center gap-2">
        <Clock className="w-4 h-4" />
        Last updated: {new Date(settings.updatedAt).toLocaleString()}
      </div>
    </div>
  )
}
