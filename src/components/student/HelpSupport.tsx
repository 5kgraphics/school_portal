'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  HelpCircle,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Clock,
  ChevronDown,
  ChevronUp,
  Send,
  FileText,
  CreditCard,
  UserCheck,
  BookOpen,
  AlertCircle,
  ExternalLink
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface FAQItem {
  question: string
  answer: string
  category: string
}

const faqs: FAQItem[] = [
  {
    category: 'Registration',
    question: 'How do I register for courses?',
    answer: 'Navigate to the "Registration" tab in your student portal. Select the courses you wish to register for the current semester and submit. Your registration will be reviewed and approved by your department.'
  },
  {
    category: 'Registration',
    question: 'What is the deadline for course registration?',
    answer: 'Course registration typically closes 2 weeks after the semester begins. Late registration attracts a penalty fee of ₦5,000. Check the announcements section for the current session\'s deadline.'
  },
  {
    category: 'Fees',
    question: 'How do I pay my school fees?',
    answer: 'Go to the "Fees" tab to view your fee assessment. Click on "Pay Now" to generate an invoice. You can pay via debit card, bank transfer, or visit any designated bank with your invoice number.'
  },
  {
    category: 'Fees',
    question: 'Can I pay my fees in installments?',
    answer: 'Yes, the College allows installment payments. You must pay at least 60% of your fees before the semester begins and complete the balance before examinations. Contact the Bursary for the installment form.'
  },
  {
    category: 'Results',
    question: 'How do I check my results?',
    answer: 'Navigate to the "Results" tab in your portal. Your semester results will be displayed as they are uploaded by your lecturers. You can also download your transcript from the "Transcript" tab.'
  },
  {
    category: 'Results',
    question: 'What is the minimum CGPA required to pass?',
    answer: 'The minimum CGPA varies by program: NCE requires 1.00, Diploma requires 1.50, and Degree programs require 1.50. Students below these thresholds may be placed on academic probation.'
  },
  {
    category: 'Examination',
    question: 'What do I need to bring to the examination hall?',
    answer: 'You must bring your student ID card, examination docket (printed from portal), and writing materials. Mobile phones, smart watches, and electronic devices are strictly prohibited.'
  },
  {
    category: 'Examination',
    question: 'What happens if I miss an examination?',
    answer: 'Missing an examination without valid reason results in an automatic F grade. If you have a valid medical emergency, submit your evidence to the Examinations Officer within 48 hours for possible consideration.'
  },
  {
    category: 'General',
    question: 'How do I get my student ID card?',
    answer: 'After paying your acceptance fee and at least 60% of your tuition, visit the Student Affairs office with your passport photograph and payment receipt to collect your ID card.'
  },
  {
    category: 'General',
    question: 'How do I change my course or program?',
    answer: 'Program change requests must be submitted within the first semester of admission. Obtain a change of program form from the Registry, complete it with required signatures, and submit before the deadline.'
  }
]

export default function HelpSupport() {
  const { toast } = useToast()
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [submitting, setSubmitting] = useState(false)
  
  // Support ticket form state
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    category: '',
    message: ''
  })

  const filteredFaqs = selectedCategory === 'all' 
    ? faqs 
    : faqs.filter(f => f.category === selectedCategory)

  const categories = ['all', ...new Set(faqs.map(f => f.category))]

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!ticketForm.subject || !ticketForm.category || !ticketForm.message) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        variant: 'destructive'
      })
      return
    }

    setSubmitting(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    toast({
      title: 'Ticket Submitted',
      description: 'Your support ticket has been submitted. You will receive a response within 24-48 hours.'
    })
    
    setTicketForm({ subject: '', category: '', message: '' })
    setSubmitting(false)
  }

  return (
    <div className="space-y-6">
      {/* Quick Contact Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Phone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Phone Support</p>
                <p className="font-medium dark:text-white">+234 907 717 7717</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Email Support</p>
                <p className="font-medium dark:text-white">support@turathcollege.edu.ng</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Office Hours</p>
                <p className="font-medium dark:text-white">Mon - Fri: 8AM - 4PM</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FAQ Section */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg dark:text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                Frequently Asked Questions
              </CardTitle>
              <CardDescription className="dark:text-gray-400">
                Find quick answers to common questions
              </CardDescription>
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-32 dark:bg-gray-700 dark:border-gray-600">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>
                    {cat === 'all' ? 'All Topics' : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {filteredFaqs.map((faq, index) => (
            <div
              key={index}
              className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
            >
              <button
                onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                className="w-full flex items-center justify-between p-4 text-left bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium dark:text-white">{faq.question}</span>
                  <Badge variant="outline" className="text-xs dark:border-gray-600">
                    {faq.category}
                  </Badge>
                </div>
                {expandedFaq === index ? (
                  <ChevronUp className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                )}
              </button>
              {expandedFaq === index && (
                <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-300">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Support Ticket Form */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg dark:text-white flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Submit a Support Ticket
          </CardTitle>
          <CardDescription className="dark:text-gray-400">
            Can&apos;t find what you&apos;re looking for? Submit a ticket and we&apos;ll get back to you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitTicket} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Category</Label>
                <Select 
                  value={ticketForm.category} 
                  onValueChange={(value) => setTicketForm({ ...ticketForm, category: value })}
                >
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="registration">Course Registration</SelectItem>
                    <SelectItem value="fees">Fee Payment</SelectItem>
                    <SelectItem value="results">Results & Transcript</SelectItem>
                    <SelectItem value="examination">Examination</SelectItem>
                    <SelectItem value="id_card">ID Card</SelectItem>
                    <SelectItem value="technical">Technical Issue</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Subject</Label>
                <Input
                  placeholder="Brief description of your issue"
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="dark:text-gray-200">Message</Label>
              <Textarea
                placeholder="Please provide detailed information about your issue..."
                value={ticketForm.message}
                onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                rows={4}
                className="dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <Button 
              type="submit" 
              className="bg-green-700 hover:bg-green-800 dark:bg-green-600"
              disabled={submitting}
            >
              {submitting ? (
                <>Submitting...</>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Ticket
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Quick Links */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg dark:text-white">Quick Links</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Useful resources and downloads
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="justify-start dark:border-gray-600" asChild>
              <a href="#" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Student Handbook
                <ExternalLink className="w-3 h-3 ml-auto" />
              </a>
            </Button>
            <Button variant="outline" className="justify-start dark:border-gray-600" asChild>
              <a href="#" className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Academic Calendar
                <ExternalLink className="w-3 h-3 ml-auto" />
              </a>
            </Button>
            <Button variant="outline" className="justify-start dark:border-gray-600" asChild>
              <a href="#" className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Fee Schedule
                <ExternalLink className="w-3 h-3 ml-auto" />
              </a>
            </Button>
            <Button variant="outline" className="justify-start dark:border-gray-600" asChild>
              <a href="#" className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                Exam Guidelines
                <ExternalLink className="w-3 h-3 ml-auto" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Location */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-gray-800 dark:to-gray-700 border-gray-200 dark:border-gray-600">
        <CardContent className="pt-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <MapPin className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="font-semibold dark:text-white mb-1">Turath College of Education, Kano</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                Gwauron Dutse Opp. Custom Training Center, Kano PMB 4393, Kano Nigeria
              </p>
              <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                <span>+234 907 717 7717</span>
                <span>+234 802 969 5230</span>
                <span>info@turathcollege.edu.ng</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
