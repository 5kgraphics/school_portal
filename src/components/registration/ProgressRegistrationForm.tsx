'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Heart,
  Briefcase,
  Activity,
  Save,
  Loader2,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  FileText,
  Building,
  Calendar,
  Droplets,
  AlertCircle,
  Clock
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface ApplicationProgress {
  id: string
  studentId: string
  dateOfBirth: string | null
  gender: string | null
  nationality: string | null
  religion: string | null
  maritalStatus: string | null
  contactAddress: string | null
  permanentHomeAddress: string | null
  nextOfKinName: string | null
  nextOfKinPhone: string | null
  nextOfKinRelationship: string | null
  nextOfKinAddress: string | null
  highestQualification: string | null
  schoolAttended: string | null
  yearOfGraduation: string | null
  examNumber: string | null
  examYear: string | null
  subjectsPassed: string | null
  oLevelResults: string | null
  jambRegistrationNumber: string | null
  jambScore: number | null
  jambYear: string | null
  guardianName: string | null
  guardianPhone: string | null
  guardianEmail: string | null
  guardianOccupation: string | null
  guardianAddress: string | null
  relationshipToStudent: string | null
  sponsorName: string | null
  sponsorPhone: string | null
  sponsorEmail: string | null
  sponsorAddress: string | null
  sponsorOccupation: string | null
  bloodGroup: string | null
  genotype: string | null
  anyDisability: string | null
  disabilityDetails: string | null
  medicalConditions: string | null
  passportPhotoUrl: string | null
  formCompleted: boolean
  documentsUploaded: boolean
  progressPercentage: number
  status: string
  submittedAt: string | null
  createdAt: string
}

interface ProgressRegistrationFormProps {
  studentId: string
  onComplete: () => void
  onSkip?: () => void
  isOpen: boolean
  existingProgress?: ApplicationProgress | null
}

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
const GENOTYPES = ['AA', 'AS', 'SS', 'AC', 'SC', 'CC']
const RELATIONSHIPS = ['Father', 'Mother', 'Spouse', 'Brother', 'Sister', 'Uncle', 'Aunt', 'Guardian', 'Other']
const QUALIFICATIONS = ['WAEC', 'NECO', 'NABTEB', 'GCE', 'Other']
const YEARS = Array.from({ length: 20 }, (_, i) => (new Date().getFullYear() - i).toString())

export function ProgressRegistrationForm({
  studentId,
  onComplete,
  onSkip,
  isOpen,
  existingProgress
}: ProgressRegistrationFormProps) {
  const { toast } = useToast()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState<Partial<ApplicationProgress>>({
    nationality: 'Nigerian',
    anyDisability: 'None',
    ...existingProgress
  })

  const totalSteps = 5

  const handleInputChange = (field: keyof ApplicationProgress, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSaveProgress = async (submit = false) => {
    if (submit) {
      setLoading(true)
    } else {
      setSaving(true)
    }

    try {
      const response = await fetch('/api/application-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          ...formData,
          submit
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save progress')
      }

      if (submit) {
        toast({
          title: 'Success!',
          description: 'Your registration form has been submitted successfully.'
        })
        onComplete()
      } else {
        toast({
          title: 'Saved',
          description: 'Your progress has been saved.'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
      setSaving(false)
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.gender && formData.maritalStatus
      case 2:
        return formData.contactAddress && formData.nextOfKinName && formData.nextOfKinPhone
      case 3:
        return formData.highestQualification && formData.schoolAttended
      case 4:
        return formData.guardianName && formData.guardianPhone
      case 5:
        return formData.bloodGroup && formData.genotype
      default:
        return true
    }
  }

  const progressPercentage = existingProgress?.progressPercentage || formData.progressPercentage || 0

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-700">
            <FileText className="w-5 h-5" />
            Complete Your Registration
          </DialogTitle>
          <DialogDescription>
            Please complete this form to finish your application process.
          </DialogDescription>
        </DialogHeader>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>Step {currentStep} of {totalSteps}</span>
            <span>{progressPercentage}% Complete</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>

        {/* Step Indicators */}
        <div className="flex justify-between mb-6">
          {['Personal', 'Contact', 'Education', 'Guardian', 'Medical'].map((step, index) => (
            <div key={step} className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep > index + 1
                  ? 'bg-green-600 text-white'
                  : currentStep === index + 1
                    ? 'bg-green-700 text-white'
                    : 'bg-gray-200 text-gray-500'
              }`}>
                {currentStep > index + 1 ? <CheckCircle className="w-4 h-4" /> : index + 1}
              </div>
              <span className="text-xs mt-1 hidden sm:block">{step}</span>
            </div>
          ))}
        </div>

        {/* Form Steps */}
        <div className="space-y-4">
          {/* Step 1: Personal Details */}
          {currentStep === 1 && (
            <Card className="border-green-200">
              <CardHeader className="bg-green-50 pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="w-5 h-5 text-green-600" />
                  Personal Details
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date of Birth</Label>
                    <Input
                      type="date"
                      value={formData.dateOfBirth?.toString().split('T')[0] || ''}
                      onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Gender *</Label>
                    <Select
                      value={formData.gender || ''}
                      onValueChange={(value) => handleInputChange('gender', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Nationality</Label>
                    <Input
                      value={formData.nationality || 'Nigerian'}
                      onChange={(e) => handleInputChange('nationality', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Religion</Label>
                    <Select
                      value={formData.religion || ''}
                      onValueChange={(value) => handleInputChange('religion', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select religion" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Islam">Islam</SelectItem>
                        <SelectItem value="Christianity">Christianity</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Marital Status *</Label>
                    <Select
                      value={formData.maritalStatus || ''}
                      onValueChange={(value) => handleInputChange('maritalStatus', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Single">Single</SelectItem>
                        <SelectItem value="Married">Married</SelectItem>
                        <SelectItem value="Divorced">Divorced</SelectItem>
                        <SelectItem value="Widowed">Widowed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Contact Details */}
          {currentStep === 2 && (
            <Card className="border-green-200">
              <CardHeader className="bg-green-50 pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-green-600" />
                  Contact Details
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="space-y-2">
                  <Label>Contact Address *</Label>
                  <Input
                    placeholder="Your current residential address"
                    value={formData.contactAddress || ''}
                    onChange={(e) => handleInputChange('contactAddress', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Permanent Home Address</Label>
                  <Input
                    placeholder="Your permanent home address"
                    value={formData.permanentHomeAddress || ''}
                    onChange={(e) => handleInputChange('permanentHomeAddress', e.target.value)}
                  />
                </div>

                <div className="border-t pt-4 mt-4">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Heart className="w-4 h-4 text-red-500" />
                    Next of Kin (Emergency Contact) *
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Full Name *</Label>
                      <Input
                        placeholder="Next of kin full name"
                        value={formData.nextOfKinName || ''}
                        onChange={(e) => handleInputChange('nextOfKinName', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone Number *</Label>
                      <Input
                        placeholder="e.g., 08012345678"
                        value={formData.nextOfKinPhone || ''}
                        onChange={(e) => handleInputChange('nextOfKinPhone', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Relationship</Label>
                      <Select
                        value={formData.nextOfKinRelationship || ''}
                        onValueChange={(value) => handleInputChange('nextOfKinRelationship', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select relationship" />
                        </SelectTrigger>
                        <SelectContent>
                          {RELATIONSHIPS.map(rel => (
                            <SelectItem key={rel} value={rel}>{rel}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Address</Label>
                      <Input
                        placeholder="Next of kin address"
                        value={formData.nextOfKinAddress || ''}
                        onChange={(e) => handleInputChange('nextOfKinAddress', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Educational Background */}
          {currentStep === 3 && (
            <Card className="border-green-200">
              <CardHeader className="bg-green-50 pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-green-600" />
                  Educational Background
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Highest Qualification *</Label>
                    <Select
                      value={formData.highestQualification || ''}
                      onValueChange={(value) => handleInputChange('highestQualification', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select qualification" />
                      </SelectTrigger>
                      <SelectContent>
                        {QUALIFICATIONS.map(qual => (
                          <SelectItem key={qual} value={qual}>{qual}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>School Attended *</Label>
                    <Input
                      placeholder="Secondary school name"
                      value={formData.schoolAttended || ''}
                      onChange={(e) => handleInputChange('schoolAttended', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Year of Graduation</Label>
                    <Select
                      value={formData.yearOfGraduation || ''}
                      onValueChange={(value) => handleInputChange('yearOfGraduation', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        {YEARS.map(year => (
                          <SelectItem key={year} value={year}>{year}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Exam Number</Label>
                    <Input
                      placeholder="WAEC/NECO exam number"
                      value={formData.examNumber || ''}
                      onChange={(e) => handleInputChange('examNumber', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Exam Year</Label>
                    <Select
                      value={formData.examYear || ''}
                      onValueChange={(value) => handleInputChange('examYear', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        {YEARS.map(year => (
                          <SelectItem key={year} value={year}>{year}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Subjects Passed</Label>
                    <Input
                      placeholder="Number of subjects"
                      type="number"
                      value={formData.subjectsPassed || ''}
                      onChange={(e) => handleInputChange('subjectsPassed', e.target.value)}
                    />
                  </div>
                </div>

                <div className="border-t pt-4 mt-4">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Building className="w-4 h-4 text-blue-500" />
                    JAMB Details (Optional)
                  </h4>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>JAMB Registration Number</Label>
                      <Input
                        placeholder="JAMB reg number"
                        value={formData.jambRegistrationNumber || ''}
                        onChange={(e) => handleInputChange('jambRegistrationNumber', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>JAMB Score</Label>
                      <Input
                        placeholder="e.g., 200"
                        type="number"
                        value={formData.jambScore || ''}
                        onChange={(e) => handleInputChange('jambScore', parseInt(e.target.value))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>JAMB Year</Label>
                      <Select
                        value={formData.jambYear || ''}
                        onValueChange={(value) => handleInputChange('jambYear', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select year" />
                        </SelectTrigger>
                        <SelectContent>
                          {YEARS.map(year => (
                            <SelectItem key={year} value={year}>{year}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Guardian Information */}
          {currentStep === 4 && (
            <Card className="border-green-200">
              <CardHeader className="bg-green-50 pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="w-5 h-5 text-green-600" />
                  Guardian/Parent Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Guardian Name *</Label>
                    <Input
                      placeholder="Full name"
                      value={formData.guardianName || ''}
                      onChange={(e) => handleInputChange('guardianName', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number *</Label>
                    <Input
                      placeholder="e.g., 08012345678"
                      value={formData.guardianPhone || ''}
                      onChange={(e) => handleInputChange('guardianPhone', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      placeholder="Guardian email"
                      value={formData.guardianEmail || ''}
                      onChange={(e) => handleInputChange('guardianEmail', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Occupation</Label>
                    <Input
                      placeholder="Guardian occupation"
                      value={formData.guardianOccupation || ''}
                      onChange={(e) => handleInputChange('guardianOccupation', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Address</Label>
                    <Input
                      placeholder="Guardian address"
                      value={formData.guardianAddress || ''}
                      onChange={(e) => handleInputChange('guardianAddress', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Relationship to Student</Label>
                    <Select
                      value={formData.relationshipToStudent || ''}
                      onValueChange={(value) => handleInputChange('relationshipToStudent', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select relationship" />
                      </SelectTrigger>
                      <SelectContent>
                        {RELATIONSHIPS.map(rel => (
                          <SelectItem key={rel} value={rel}>{rel}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="border-t pt-4 mt-4">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-purple-500" />
                    Sponsor Information (If Different from Guardian)
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Sponsor Name</Label>
                      <Input
                        placeholder="Sponsor full name"
                        value={formData.sponsorName || ''}
                        onChange={(e) => handleInputChange('sponsorName', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Sponsor Phone</Label>
                      <Input
                        placeholder="Sponsor phone number"
                        value={formData.sponsorPhone || ''}
                        onChange={(e) => handleInputChange('sponsorPhone', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Sponsor Email</Label>
                      <Input
                        placeholder="Sponsor email"
                        value={formData.sponsorEmail || ''}
                        onChange={(e) => handleInputChange('sponsorEmail', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Sponsor Occupation</Label>
                      <Input
                        placeholder="Sponsor occupation"
                        value={formData.sponsorOccupation || ''}
                        onChange={(e) => handleInputChange('sponsorOccupation', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 5: Medical Information */}
          {currentStep === 5 && (
            <Card className="border-green-200">
              <CardHeader className="bg-green-50 pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="w-5 h-5 text-green-600" />
                  Medical Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <Alert className="bg-blue-50 border-blue-200">
                  <AlertDescription className="text-blue-700">
                    This information is confidential and will only be used for health and emergency purposes.
                  </AlertDescription>
                </Alert>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-red-500" />
                      Blood Group *
                    </Label>
                    <Select
                      value={formData.bloodGroup || ''}
                      onValueChange={(value) => handleInputChange('bloodGroup', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select blood group" />
                      </SelectTrigger>
                      <SelectContent>
                        {BLOOD_GROUPS.map(bg => (
                          <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Genotype *</Label>
                    <Select
                      value={formData.genotype || ''}
                      onValueChange={(value) => handleInputChange('genotype', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select genotype" />
                      </SelectTrigger>
                      <SelectContent>
                        {GENOTYPES.map(g => (
                          <SelectItem key={g} value={g}>{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Any Disability? *</Label>
                    <Select
                      value={formData.anyDisability || 'None'}
                      onValueChange={(value) => handleInputChange('anyDisability', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="None">None</SelectItem>
                        <SelectItem value="Yes">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.anyDisability === 'Yes' && (
                    <div className="space-y-2">
                      <Label>Disability Details</Label>
                      <Input
                        placeholder="Please specify"
                        value={formData.disabilityDetails || ''}
                        onChange={(e) => handleInputChange('disabilityDetails', e.target.value)}
                      />
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Any Known Medical Conditions?</Label>
                  <Input
                    placeholder="e.g., Asthma, Diabetes, Allergies (Leave blank if none)"
                    value={formData.medicalConditions || ''}
                    onChange={(e) => handleInputChange('medicalConditions', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6 pt-4 border-t">
          <div className="flex gap-2">
            {currentStep > 1 ? (
              <Button variant="outline" onClick={() => setCurrentStep(prev => prev - 1)} disabled={loading}>
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
            ) : onSkip ? (
              <Button variant="ghost" onClick={onSkip} disabled={loading}>
                Skip for Now
              </Button>
            ) : null}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleSaveProgress(false)}
              disabled={saving || loading}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save Progress
            </Button>

            {currentStep < totalSteps ? (
              <Button
                onClick={() => setCurrentStep(prev => prev + 1)}
                disabled={!canProceed()}
                className="bg-green-700 hover:bg-green-800"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={() => handleSaveProgress(true)}
                disabled={loading || !canProceed()}
                className="bg-green-700 hover:bg-green-800"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-2" />
                )}
                Submit Registration
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Progress Status Card Component
export function ProgressStatusCard({ progress, onStartForm }: {
  progress: ApplicationProgress | null
  onStartForm: () => void
}) {
  if (!progress) return null

  const statusColors = {
    incomplete: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
    verified: 'bg-green-100 text-green-800'
  }

  return (
    <Card className="border-green-200">
      <CardHeader className="bg-green-50 pb-3">
        <CardTitle className="text-lg flex items-center justify-between">
          <span className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-green-600" />
            Registration Progress
          </span>
          <Badge className={statusColors[progress.status as keyof typeof statusColors] || statusColors.incomplete}>
            {progress.status.charAt(0).toUpperCase() + progress.status.slice(1)}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Completion</span>
              <span className="font-medium">{progress.progressPercentage}%</span>
            </div>
            <Progress value={progress.progressPercentage} className="h-2" />
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-2">
              {progress.formCompleted ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <Clock className="w-4 h-4 text-yellow-600" />
              )}
              <span>Form {progress.formCompleted ? 'Completed' : 'Pending'}</span>
            </div>
            <div className="flex items-center gap-2">
              {progress.documentsUploaded ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <Clock className="w-4 h-4 text-yellow-600" />
              )}
              <span>Documents {progress.documentsUploaded ? 'Uploaded' : 'Pending'}</span>
            </div>
          </div>

          {progress.status === 'incomplete' && progress.progressPercentage < 100 && (
            <Button onClick={onStartForm} className="w-full bg-green-700 hover:bg-green-800">
              {progress.progressPercentage > 0 ? 'Continue Registration' : 'Start Registration'}
            </Button>
          )}

          {progress.status === 'completed' && (
            <Alert className="bg-blue-50 border-blue-200">
              <AlertDescription className="text-blue-700 text-sm">
                Your registration form has been submitted. Waiting for verification by the admin.
              </AlertDescription>
            </Alert>
          )}

          {progress.status === 'verified' && (
            <Alert className="bg-green-50 border-green-200">
              <AlertDescription className="text-green-700 text-sm">
                Your registration has been verified. You can now proceed with your application.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
