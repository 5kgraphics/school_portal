'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { 
  GraduationCap, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  BookOpen,
  Lock,
  Loader2,
  CheckCircle,
  Download,
  CreditCard,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  Building,
  Award,
  Clock,
  Info
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { NIGERIAN_STATES, PROGRAM_CONFIGS, COURSES_BY_PROGRAM, ProgramType, EntryMode } from '@/lib/auth'
import { useTheme } from 'next-themes'

interface RegistrationData {
  fullName: string
  email: string
  phone: string
  stateOfOrigin: string
  course: string
  password: string
  programType: ProgramType
  entryMode: EntryMode
}

interface StudentData {
  id: string
  applicationNumber: string
  fullName: string
  email: string
  phone: string
  stateOfOrigin: string
  course: string
  status: string
  programType: ProgramType
  entryMode: EntryMode
  createdAt: string
}

interface PaymentData {
  id: string
  invoiceId: string
  amount: number
  purpose: string
  status: string
  createdAt: string
}

// Program Type Selection Component
function ProgramTypeSelector({ 
  value, 
  onChange 
}: { 
  value: ProgramType
  onChange: (value: ProgramType) => void 
}) {
  const programs = [
    { 
      type: 'NCE' as ProgramType, 
      name: 'NCE', 
      fullName: 'Nigeria Certificate in Education',
      duration: '3 Years',
      award: 'NCE Certificate',
      body: 'NCCE',
      description: 'Teacher education program leading to NCE certification'
    },
    { 
      type: 'DIPLOMA' as ProgramType, 
      name: 'National Diploma', 
      fullName: 'National Diploma (ND)',
      duration: '2 Years',
      award: 'ND Certificate',
      body: 'NBTE',
      description: 'Technical education program leading to National Diploma'
    },
    { 
      type: 'B_ED' as ProgramType, 
      name: 'B.Ed', 
      fullName: 'Bachelor of Education',
      duration: '4 Years',
      award: 'B.Ed Degree',
      body: 'NUC',
      description: 'Education degree program for teacher certification'
    },
    { 
      type: 'B_SC' as ProgramType, 
      name: 'B.Sc', 
      fullName: 'Bachelor of Science',
      duration: '4 Years',
      award: 'B.Sc Degree',
      body: 'NUC',
      description: 'Science degree program in various disciplines'
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {programs.map((program) => (
        <div
          key={program.type}
          onClick={() => onChange(program.type)}
          className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
            value === program.type
              ? 'border-green-600 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-200 hover:border-green-400 dark:border-gray-700'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
              value === program.type ? 'border-green-600 bg-green-600' : 'border-gray-300'
            }`}>
              {value === program.type && (
                <CheckCircle className="w-3 h-3 text-white" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-gray-900 dark:text-white">{program.name}</h3>
                <Badge variant="outline" className="text-xs">{program.body}</Badge>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{program.fullName}</p>
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-600 dark:text-gray-300">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {program.duration}
                </span>
                <span className="flex items-center gap-1">
                  <Award className="w-3 h-3" /> {program.award}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{program.description}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// Entry Mode Selector
function EntryModeSelector({
  programType,
  value,
  onChange
}: {
  programType: ProgramType
  value: EntryMode
  onChange: (value: EntryMode) => void
}) {
  const entryModesByProgram: Record<ProgramType, { mode: EntryMode; label: string; description: string }[]> = {
    NCE: [
      { mode: 'UTME', label: 'UTME Entry', description: 'Entry through JAMB UTME examination' },
      { mode: 'JAMB', label: 'JAMB Direct', description: 'Direct JAMB admission' },
    ],
    DIPLOMA: [
      { mode: 'UTME', label: 'UTME Entry', description: 'Entry through JAMB UTME examination' },
      { mode: 'JAMB', label: 'JAMB Direct', description: 'Direct JAMB admission' },
    ],
    B_ED: [
      { mode: 'UTME', label: 'UTME (100 Level)', description: 'Start from 100 Level - 4 years' },
      { mode: 'DIRECT_ENTRY', label: 'Direct Entry (200 Level)', description: 'Start from 200 Level - 3 years (NCE/Diploma holders)' },
    ],
    B_SC: [
      { mode: 'UTME', label: 'UTME (100 Level)', description: 'Start from 100 Level - 4 years' },
      { mode: 'DIRECT_ENTRY', label: 'Direct Entry (200 Level)', description: 'Start from 200 Level - 3 years (NCE/Diploma holders)' },
    ],
  }

  const entryModes = entryModesByProgram[programType] || entryModesByProgram.NCE

  return (
    <div className="space-y-3">
      <Label className="flex items-center gap-2">
        <Building className="w-4 h-4" />
        Entry Mode
      </Label>
      <RadioGroup value={value} onValueChange={(v) => onChange(v as EntryMode)}>
        {entryModes.map((entry) => (
          <div key={entry.mode} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800">
            <RadioGroupItem value={entry.mode} id={entry.mode} />
            <Label htmlFor={entry.mode} className="flex-1 cursor-pointer">
              <span className="font-medium">{entry.label}</span>
              <p className="text-sm text-gray-500">{entry.description}</p>
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  )
}

// Theme Toggle Component
function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0)
    return () => clearTimeout(timer)
  }, [])

  if (!mounted) return null

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="text-white hover:bg-white/10"
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5" />
      ) : (
        <Moon className="w-5 h-5" />
      )}
    </Button>
  )
}

// Header Component
function ApplyHeader() {
  return (
    <header className="bg-gradient-to-r from-green-800 to-green-600 dark:from-green-900 dark:to-green-800 text-white sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <a href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden">
              <Image
                src="/images/logo.png"
                alt="Turath College Logo"
                width={40}
                height={40}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-lg font-bold">Turath College</h1>
              <p className="text-xs text-green-200">Application Portal</p>
            </div>
          </a>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <a href="/">
              <Button variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-green-700">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}

// Progress Steps
function ProgressSteps({ currentStep }: { currentStep: number }) {
  const steps = [
    { number: 1, title: 'Program & Personal' },
    { number: 2, title: 'Course Selection' },
    { number: 3, title: 'Account Setup' },
    { number: 4, title: 'Review & Submit' },
  ]

  return (
    <div className="mb-8">
      <div className="flex items-center justify-center">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm ${
                currentStep > step.number 
                  ? 'bg-green-600 text-white' 
                  : currentStep === step.number 
                    ? 'bg-green-700 text-white' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-300'
              }`}>
                {currentStep > step.number ? <CheckCircle className="w-5 h-5" /> : step.number}
              </div>
              <span className={`text-xs mt-1 hidden sm:block ${
                currentStep >= step.number ? 'text-green-700 font-medium' : 'text-gray-400'
              }`}>
                {step.title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={`w-12 sm:w-20 h-1 mx-1 ${
                currentStep > step.number ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// Registration Form Component
function RegistrationForm({ 
  onComplete 
}: { 
  onComplete: (student: StudentData, payment: PaymentData) => void 
}) {
  const { toast } = useToast()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<RegistrationData>({
    fullName: '',
    email: '',
    phone: '',
    stateOfOrigin: '',
    course: '',
    password: '',
    programType: 'NCE',
    entryMode: 'UTME'
  })
  const [confirmPassword, setConfirmPassword] = useState('')

  // Get courses based on selected program type
  const availableCourses = COURSES_BY_PROGRAM[formData.programType] || []

  // Reset course when program type changes
  useEffect(() => {
    if (formData.course && !availableCourses.find(c => c.name === formData.course)) {
      setFormData(prev => ({ ...prev, course: '' }))
    }
  }, [formData.programType, availableCourses, formData.course])

  const handleInputChange = (field: keyof RegistrationData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const validateStep = () => {
    switch (currentStep) {
      case 1:
        if (!formData.programType) {
          toast({ title: 'Error', description: 'Please select a program type', variant: 'destructive' })
          return false
        }
        if (!formData.fullName.trim()) {
          toast({ title: 'Error', description: 'Please enter your full name', variant: 'destructive' })
          return false
        }
        if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          toast({ title: 'Error', description: 'Please enter a valid email address', variant: 'destructive' })
          return false
        }
        if (!formData.phone.trim() || formData.phone.length < 11) {
          toast({ title: 'Error', description: 'Please enter a valid phone number', variant: 'destructive' })
          return false
        }
        return true
      case 2:
        if (!formData.stateOfOrigin) {
          toast({ title: 'Error', description: 'Please select your state of origin', variant: 'destructive' })
          return false
        }
        if (!formData.course) {
          toast({ title: 'Error', description: 'Please select your course of study', variant: 'destructive' })
          return false
        }
        return true
      case 3:
        if (!formData.password || formData.password.length < 6) {
          toast({ title: 'Error', description: 'Password must be at least 6 characters', variant: 'destructive' })
          return false
        }
        if (formData.password !== confirmPassword) {
          toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' })
          return false
        }
        return true
      default:
        return true
    }
  }

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep(prev => Math.min(prev + 1, 4))
    }
  }

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed')
      }

      toast({
        title: 'Success!',
        description: 'Your application has been submitted successfully.',
      })

      onComplete(data.student, data.payment)
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Registration failed',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const programConfig = PROGRAM_CONFIGS[formData.programType]

  return (
    <div className="max-w-2xl mx-auto">
      <ProgressSteps currentStep={currentStep} />
      
      <Card className="border-2 border-green-100 dark:border-gray-700 bg-white dark:bg-gray-800">
        <CardHeader className="bg-green-50 dark:bg-gray-700">
          <CardTitle className="text-green-800 dark:text-green-300">
            {currentStep === 1 && 'Program Selection & Personal Information'}
            {currentStep === 2 && 'Course Selection'}
            {currentStep === 3 && 'Account Setup'}
            {currentStep === 4 && 'Review & Submit'}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && 'Select your program and enter your personal details'}
            {currentStep === 2 && 'Select your state of origin and course'}
            {currentStep === 3 && 'Create your account password'}
            {currentStep === 4 && 'Review your information before submitting'}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {/* Step 1: Program & Personal Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              {/* Program Type Selection */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-lg font-semibold">
                  <GraduationCap className="w-5 h-5" />
                  Select Program Type
                </Label>
                <ProgramTypeSelector 
                  value={formData.programType} 
                  onChange={(value) => handleInputChange('programType', value)} 
                />
              </div>

              {/* Entry Mode Selection */}
              <EntryModeSelector
                programType={formData.programType}
                value={formData.entryMode}
                onChange={(value) => handleInputChange('entryMode', value)}
              />

              {/* Program Info Box */}
              <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
                <Info className="w-4 h-4 text-blue-600" />
                <AlertDescription className="text-blue-700 dark:text-blue-300">
                  <strong>{programConfig.fullName}</strong> - {programConfig.duration} years, {programConfig.totalSemesters} semesters.
                  Award: {programConfig.award}. Regulated by {programConfig.regulatoryBody}.
                </AlertDescription>
              </Alert>

              {/* Personal Information */}
              <div className="border-t pt-6 space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Personal Information</h3>
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Full Name
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="border-green-200 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="border-green-200 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    placeholder="e.g., 08012345678"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="border-green-200 focus:border-green-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Course Selection */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  State of Origin
                </Label>
                <Select
                  value={formData.stateOfOrigin}
                  onValueChange={(value) => handleInputChange('stateOfOrigin', value)}
                >
                  <SelectTrigger className="border-green-200 focus:border-green-500">
                    <SelectValue placeholder="Select your state of origin" />
                  </SelectTrigger>
                  <SelectContent>
                    {NIGERIAN_STATES.map((state) => (
                      <SelectItem key={state} value={state}>
                        {state}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Course of Study ({programConfig.name} Programs)
                </Label>
                <Select
                  value={formData.course}
                  onValueChange={(value) => handleInputChange('course', value)}
                >
                  <SelectTrigger className="border-green-200 focus:border-green-500">
                    <SelectValue placeholder="Select your preferred course" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCourses.map((course) => (
                      <SelectItem key={course.code} value={course.name}>
                        {course.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 3: Account Setup */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <Alert className="bg-blue-50 border-blue-200">
                <AlertDescription className="text-blue-700">
                  Create a password for your account. You will use this to login to your student portal.
                </AlertDescription>
              </Alert>
              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password (min. 6 characters)"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className="border-green-200 focus:border-green-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="border-green-200 focus:border-green-500"
                />
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <Alert className="bg-green-50 border-green-200">
                <AlertDescription className="text-green-700">
                  Please review your information before submitting. You will not be able to change these details after submission.
                </AlertDescription>
              </Alert>
              <div className="grid gap-4 py-4">
                {/* Program Details */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Program Details</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <Label className="text-gray-500 text-sm">Program Type</Label>
                      <p className="font-medium">{programConfig.fullName}</p>
                    </div>
                    <div>
                      <Label className="text-gray-500 text-sm">Entry Mode</Label>
                      <p className="font-medium">{formData.entryMode === 'UTME' ? 'UTME Entry' : formData.entryMode === 'DIRECT_ENTRY' ? 'Direct Entry' : 'JAMB'}</p>
                    </div>
                    <div>
                      <Label className="text-gray-500 text-sm">Duration</Label>
                      <p className="font-medium">{programConfig.duration} Years</p>
                    </div>
                    <div>
                      <Label className="text-gray-500 text-sm">Award</Label>
                      <p className="font-medium">{programConfig.award}</p>
                    </div>
                  </div>
                </div>

                {/* Personal Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500 text-sm">Full Name</Label>
                    <p className="font-medium">{formData.fullName}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">Email</Label>
                    <p className="font-medium">{formData.email}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">Phone</Label>
                    <p className="font-medium">{formData.phone}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">State of Origin</Label>
                    <p className="font-medium">{formData.stateOfOrigin}</p>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-gray-500 text-sm">Course of Study</Label>
                    <p className="font-medium">{formData.course}</p>
                  </div>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                  <p className="text-sm text-yellow-700">
                    <strong>Note:</strong> An application fee of ₦1,000 will be required after registration.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-6 pt-4 border-t">
            {currentStep > 1 ? (
              <Button variant="outline" onClick={handleBack} disabled={loading}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            ) : (
              <div></div>
            )}
            
            {currentStep < 4 ? (
              <Button onClick={handleNext} className="bg-green-700 hover:bg-green-800">
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading} className="bg-green-700 hover:bg-green-800">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Application
                    <CheckCircle className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Success Component with Invoice
function SuccessView({ 
  student, 
  payment,
  onPayNow 
}: { 
  student: StudentData
  payment: PaymentData
  onPayNow: () => void 
}) {
  const [downloading, setDownloading] = useState(false)

  const downloadInvoice = async () => {
    setDownloading(true)
    
    try {
      const response = await fetch('/api/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: payment.id,
          studentId: student.id,
          type: 'invoice'
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate PDF')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Invoice_${payment.invoiceId}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to download PDF:', error)
    } finally {
      setDownloading(false)
    }
  }

  const programConfig = PROGRAM_CONFIGS[student.programType]

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="border-2 border-green-200">
        <CardHeader className="bg-green-50 text-center">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <CardTitle className="text-2xl text-green-800">Application Successful!</CardTitle>
          <CardDescription>
            Your application has been submitted successfully
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-center text-yellow-800 font-medium">
              Your Application Number: <span className="text-xl">{student.applicationNumber}</span>
            </p>
            <p className="text-center text-sm text-yellow-600 mt-1">
              Please save this number for future reference
            </p>
          </div>

          <div className="border rounded-lg p-4 mb-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-green-700" />
              Program Details
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">Program:</span>
                <p className="font-medium">{programConfig?.fullName || student.programType}</p>
              </div>
              <div>
                <span className="text-gray-500">Entry Mode:</span>
                <p className="font-medium">{student.entryMode}</p>
              </div>
              <div>
                <span className="text-gray-500">Duration:</span>
                <p className="font-medium">{programConfig?.duration || '-'} Years</p>
              </div>
              <div>
                <span className="text-gray-500">Award:</span>
                <p className="font-medium">{programConfig?.award || '-'}</p>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 mb-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-green-700" />
              Invoice Details
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">Invoice ID:</span>
                <p className="font-medium">{payment.invoiceId}</p>
              </div>
              <div>
                <span className="text-gray-500">Amount:</span>
                <p className="font-medium text-green-700">₦{payment.amount.toLocaleString()}</p>
              </div>
              <div>
                <span className="text-gray-500">Purpose:</span>
                <p className="font-medium">Application Fee</p>
              </div>
              <div>
                <span className="text-gray-500">Status:</span>
                <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              onClick={downloadInvoice} 
              variant="outline"
              className="flex-1"
              disabled={downloading}
            >
              <Download className="w-4 h-4 mr-2" />
              {downloading ? 'Downloading...' : 'Download Invoice (PDF)'}
            </Button>
            <Button 
              onClick={onPayNow}
              className="flex-1 bg-green-700 hover:bg-green-800"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              Pay Now
            </Button>
          </div>

          <div className="mt-6 pt-4 border-t text-center text-sm text-gray-500">
            <p>Use your Application Number and Password to login to the student portal</p>
            <a href="/student" className="text-green-700 hover:underline">Go to Student Portal</a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Main Apply Page
export default function ApplyPage() {
  const [step, setStep] = useState<'form' | 'success'>('form')
  const [studentData, setStudentData] = useState<StudentData | null>(null)
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null)
  const router = useRouter()

  const handleRegistrationComplete = (student: StudentData, payment: PaymentData) => {
    setStudentData(student)
    setPaymentData(payment)
    setStep('success')
  }

  const handlePayNow = () => {
    // Navigate to student portal for payment
    router.push('/student')
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <ApplyHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <Badge className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 mb-3">2024/2025 Session</Badge>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Admission Application</h1>
          <p className="text-gray-600 dark:text-gray-300">Choose your program and complete the form below to apply for admission</p>
        </div>

        {step === 'form' && (
          <RegistrationForm onComplete={handleRegistrationComplete} />
        )}

        {step === 'success' && studentData && paymentData && (
          <SuccessView 
            student={studentData} 
            payment={paymentData}
            onPayNow={handlePayNow}
          />
        )}
      </main>
    </div>
  )
}
