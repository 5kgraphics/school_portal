'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Camera,
  Upload,
  Loader2,
  User,
  CheckCircle,
  AlertCircle,
  Trash2,
  Image as ImageIcon
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface PhotoUploadProps {
  studentId: string
  currentPhotoUrl?: string | null
  studentName: string
  onPhotoUpdate?: (photoUrl: string) => void
}

export default function PhotoUpload({
  studentId,
  currentPhotoUrl,
  studentName,
  onPhotoUpdate
}: PhotoUploadProps) {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [photoUrl, setPhotoUrl] = useState<string | null>(currentPhotoUrl || null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  useEffect(() => {
    setPhotoUrl(currentPhotoUrl || null)
  }, [currentPhotoUrl])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Check file size (max 2MB for passport photos)
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: 'File Too Large',
          description: 'Please select an image smaller than 2MB',
          variant: 'destructive'
        })
        return
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: 'Invalid File Type',
          description: 'Please select an image file',
          variant: 'destructive'
        })
        return
      }

      setSelectedFile(file)

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => setPreviewUrl(e.target?.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setLoading(true)
    try {
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64 = e.target?.result as string

        const response = await fetch('/api/student-photo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId,
            photoUrl: base64
          })
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Upload failed')
        }

        toast({
          title: 'Success',
          description: 'Profile photo updated successfully'
        })

        setPhotoUrl(base64)
        setPreviewUrl(null)
        setSelectedFile(null)
        if (onPhotoUpdate) {
          onPhotoUpdate(base64)
        }
      }
      reader.readAsDataURL(selectedFile)
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Upload failed',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRemove = async () => {
    if (!confirm('Are you sure you want to remove your profile photo?')) return

    setLoading(true)
    try {
      const response = await fetch(`/api/student-photo?studentId=${studentId}`, {
        method: 'DELETE'
      })

      if (!response.ok) throw new Error('Failed to remove photo')

      toast({
        title: 'Success',
        description: 'Profile photo removed'
      })

      setPhotoUrl(null)
      if (onPhotoUpdate) {
        onPhotoUpdate('')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to remove photo',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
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
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Camera className="w-5 h-5" />
          Profile Photo
        </CardTitle>
        <CardDescription>
          Upload a passport photograph for your ID card and profile
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current/Preview Photo */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <Avatar className="w-32 h-32 border-4 border-gray-200 dark:border-gray-700">
              {previewUrl ? (
                <AvatarImage src={previewUrl} alt="Preview" />
              ) : photoUrl ? (
                <AvatarImage src={photoUrl} alt={studentName} />
              ) : null}
              <AvatarFallback className="text-2xl bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                {getInitials(studentName)}
              </AvatarFallback>
            </Avatar>

            {/* Status indicator */}
            {photoUrl && !previewUrl && (
              <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
            )}
          </div>

          {/* Photo status */}
          <div className="text-center">
            {previewUrl ? (
              <p className="text-sm text-blue-600 dark:text-blue-400">
                Preview - Click "Save Photo" to confirm
              </p>
            ) : photoUrl ? (
              <p className="text-sm text-green-600 dark:text-green-400">
                <CheckCircle className="w-4 h-4 inline mr-1" />
                Photo uploaded
              </p>
            ) : (
              <p className="text-sm text-yellow-600 dark:text-yellow-400">
                <AlertCircle className="w-4 h-4 inline mr-1" />
                No photo uploaded
              </p>
            )}
          </div>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="user"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Action buttons */}
        <div className="flex flex-col gap-2">
          {previewUrl ? (
            <div className="flex gap-2">
              <Button
                onClick={handleUpload}
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-2" />
                )}
                Save Photo
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setPreviewUrl(null)
                  setSelectedFile(null)
                }}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <>
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                className="w-full"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload from Device
              </Button>
              <Button
                onClick={() => cameraInputRef.current?.click()}
                variant="outline"
                className="w-full"
              >
                <Camera className="w-4 h-4 mr-2" />
                Take Photo
              </Button>
              {photoUrl && (
                <Button
                  onClick={handleRemove}
                  variant="destructive"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-2" />
                  )}
                  Remove Photo
                </Button>
              )}
            </>
          )}
        </div>

        {/* Guidelines */}
        <Alert className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800">
          <ImageIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <AlertDescription className="text-blue-700 dark:text-blue-300 text-sm">
            <strong>Photo Guidelines:</strong>
            <ul className="mt-1 list-disc list-inside text-xs space-y-1">
              <li>Use a clear, recent passport photograph</li>
              <li>Face should be clearly visible</li>
              <li>White or light background preferred</li>
              <li>Maximum file size: 2MB</li>
            </ul>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
