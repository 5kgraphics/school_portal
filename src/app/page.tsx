'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  GraduationCap, 
  Users, 
  BookOpen, 
  Award, 
  Phone, 
  MapPin, 
  Mail, 
  Clock,
  ChevronRight,
  Menu,
  X,
  Loader2,
  CheckCircle,
  Download,
  CreditCard,
  User,
  Shield,
  BarChart3,
  Sun,
  Moon
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { NIGERIAN_STATES, NCE_COURSES } from '@/lib/auth'
import { useTheme } from 'next-themes'
import StudentFlashCarousel from '@/components/StudentFlashCarousel'
import NewsTicker, { QuickInfoCards } from '@/components/NewsTicker'
import AdmissionCountdown from '@/components/AdmissionCountdown'
import AlumniTestimonials from '@/components/AlumniTestimonials'
import SchoolEvents from '@/components/SchoolEvents'
import Image from 'next/image'

// Theme Toggle Component
function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Use a microtask to avoid synchronous setState warning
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
function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)

  return (
    <header className="bg-gradient-to-r from-green-800 to-green-600 dark:from-green-900 dark:to-green-800 text-white sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center overflow-hidden shadow-md">
              <Image
                src="/images/logo.png"
                alt="Turath College Logo"
                width={48}
                height={48}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold">Turath College</h1>
              <p className="text-xs text-green-200">Turath College of Education, Kano</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="#about" className="hover:text-green-200 transition">About</a>
            <a href="#programs" className="hover:text-green-200 transition">Programs</a>
            <a href="#admission" className="hover:text-green-200 transition">Admission</a>
            <a href="#contact" className="hover:text-green-200 transition">Contact</a>
          </nav>

          {/* Login Button */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-green-700">
                  Login
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Login to Portal</DialogTitle>
                  <DialogDescription>
                    Select your login type to access the portal
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <a href="/student">
                    <Button className="w-full bg-green-700 hover:bg-green-800 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Student Portal
                    </Button>
                  </a>
                  <a href="/admin">
                    <Button className="w-full bg-blue-700 hover:bg-blue-800 flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Admin Portal
                    </Button>
                  </a>
                </div>
              </DialogContent>
            </Dialog>
            <a href="/apply">
              <Button className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold">
                Apply Now
              </Button>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-green-500">
            <nav className="flex flex-col gap-3">
              <a href="#about" className="hover:text-green-200 transition py-2">About</a>
              <a href="#programs" className="hover:text-green-200 transition py-2">Programs</a>
              <a href="#admission" className="hover:text-green-200 transition py-2">Admission</a>
              <a href="#contact" className="hover:text-green-200 transition py-2">Contact</a>
              <div className="flex gap-2 pt-2">
                <a href="/student" className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent border-white text-white">
                    Login
                  </Button>
                </a>
                <a href="/apply" className="flex-1">
                  <Button className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold">
                    Apply
                  </Button>
                </a>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

// Hero Section
function HeroSection() {
  return (
    <section className="bg-gradient-to-br from-green-800 via-green-700 to-green-600 dark:from-gray-900 dark:via-green-900 dark:to-gray-900 text-white py-20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-40 h-40 border-4 border-white rounded-full"></div>
        <div className="absolute bottom-10 right-10 w-60 h-60 border-4 border-white rounded-full"></div>
        <div className="absolute top-1/2 left-1/4 w-20 h-20 border-2 border-white rounded-full"></div>
      </div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <Badge className="bg-yellow-500 text-black mb-4">2024/2025 Admission Open</Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Turath College of Education, Kano
          </h1>
          <p className="text-xl md:text-2xl text-green-100 dark:text-green-200 mb-8">
            Building Tomorrow&apos;s Educators Today. Quality Teacher Education for National Development.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/apply">
              <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold text-lg px-8">
                Apply Now <ChevronRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
            <a href="#programs">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-green-700 text-lg px-8">
                View Programs
              </Button>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

// Stats Section
function StatsSection() {
  const stats = [
    { icon: Users, value: '15,000+', label: 'Students Enrolled' },
    { icon: BookOpen, value: '70+', label: 'Programs Offered' },
    { icon: Award, value: '25+', label: 'Years of Excellence' },
    { icon: GraduationCap, value: '50,000+', label: 'Graduates' },
  ]

  return (
    <section className="py-12 bg-white dark:bg-gray-900">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div key={index} className="text-center p-6 rounded-lg bg-green-50 dark:bg-gray-800 hover:bg-green-100 dark:hover:bg-gray-700 transition">
              <stat.icon className="w-10 h-10 mx-auto text-green-700 dark:text-green-500 mb-3" />
              <div className="text-3xl font-bold text-green-800 dark:text-green-400">{stat.value}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// About Section
function AboutSection() {
  return (
    <section id="about" className="py-20 bg-gray-50 dark:bg-gray-800">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 mb-3">About Us</Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
            About NCE Programs
          </h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            The Nigeria Certificate in Education (NCE) is the minimum teaching qualification in Nigeria. 
            Our programs prepare future educators with the knowledge, skills, and competencies needed 
            to excel in the teaching profession.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="border-2 border-green-100 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600 transition bg-white dark:bg-gray-900">
            <CardHeader>
              <GraduationCap className="w-12 h-12 text-green-700 dark:text-green-500 mb-2" />
              <CardTitle className="dark:text-white">Quality Education</CardTitle>
              <CardDescription className="dark:text-gray-400">
                Our curriculum is designed to meet international standards and adapt to local needs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500" />
                  Accredited programs
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500" />
                  Experienced lecturers
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500" />
                  Modern facilities
                </li>
              </ul>
            </CardContent>
          </Card>
          <Card className="border-2 border-green-100 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600 transition bg-white dark:bg-gray-900">
            <CardHeader>
              <Users className="w-12 h-12 text-green-700 dark:text-green-500 mb-2" />
              <CardTitle className="dark:text-white">Practical Training</CardTitle>
              <CardDescription className="dark:text-gray-400">
                Gain hands-on teaching experience through our supervised teaching practice program.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500" />
                  Teaching practice
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500" />
                  Micro-teaching sessions
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500" />
                  Workshop facilities
                </li>
              </ul>
            </CardContent>
          </Card>
          <Card className="border-2 border-green-100 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600 transition bg-white dark:bg-gray-900">
            <CardHeader>
              <Award className="w-12 h-12 text-green-700 dark:text-green-500 mb-2" />
              <CardTitle className="dark:text-white">Career Support</CardTitle>
              <CardDescription className="dark:text-gray-400">
                We support our graduates with career guidance and job placement assistance.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500" />
                  Career counseling
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500" />
                  Job fair events
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500" />
                  Alumni network
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

// Programs Section
function ProgramsSection() {
  const [activeTab, setActiveTab] = useState('nce')

  const programTypes = {
    nce: {
      title: 'NCE Programs',
      description: 'Nigeria Certificate in Education - The minimum teaching qualification in Nigeria (3 years)',
      color: 'green',
      categories: [
        {
          title: 'Science Education',
          programs: ['Biology Education', 'Chemistry Education', 'Physics Education', 'Mathematics Education', 'Computer Science Education', 'Integrated Science Education']
        },
        {
          title: 'Arts & Humanities',
          programs: ['English Language Education', 'History Education', 'Christian Religious Studies', 'Islamic Studies', 'Arabic Education', 'French Education']
        },
        {
          title: 'Social Sciences',
          programs: ['Economics Education', 'Geography Education', 'Political Science Education', 'Social Studies Education']
        },
        {
          title: 'Vocational & Technical',
          programs: ['Agricultural Education', 'Business Education', 'Home Economics Education', 'Technical Education', 'Fine Arts Education']
        },
      ]
    },
    diploma: {
      title: 'Diploma Programs',
      description: 'National Diploma programs accredited by NBTE (2 years)',
      color: 'blue',
      categories: [
        {
          title: 'Education & Teaching',
          programs: ['Diploma in Education', 'Diploma in Educational Administration', 'Diploma in Guidance & Counseling', 'Diploma in Early Childhood Care']
        },
        {
          title: 'Science & Technology',
          programs: ['Diploma in Computer Science', 'Diploma in Science Laboratory Technology', 'Diploma in Statistics', 'Diploma in Data Processing']
        },
        {
          title: 'Management & Administration',
          programs: ['Diploma in Public Administration', 'Diploma in Business Administration', 'Diploma in Accounting', 'Diploma in Office Technology']
        },
        {
          title: 'Arts & Social Sciences',
          programs: ['Diploma in Mass Communication', 'Diploma in Public Relations', 'Diploma in Library & Information Science', 'Diploma in Social Work']
        },
      ]
    },
    bed: {
      title: 'B.Ed Programs',
      description: 'Bachelor of Education - Degree programs accredited by NUC (4 years)',
      color: 'purple',
      categories: [
        {
          title: 'Science Education',
          programs: ['B.Ed Biology Education', 'B.Ed Chemistry Education', 'B.Ed Physics Education', 'B.Ed Mathematics Education', 'B.Ed Computer Science Education', 'B.Ed Integrated Science']
        },
        {
          title: 'Arts & Humanities Education',
          programs: ['B.Ed English Language Education', 'B.Ed History Education', 'B.Ed Christian Religious Studies', 'B.Ed Islamic Studies', 'B.Ed Arabic Education', 'B.Ed French Education']
        },
        {
          title: 'Social Science Education',
          programs: ['B.Ed Economics Education', 'B.Ed Geography Education', 'B.Ed Political Science Education', 'B.Ed Social Studies Education']
        },
        {
          title: 'Professional Education',
          programs: ['B.Ed Educational Administration', 'B.Ed Guidance & Counseling', 'B.Ed Educational Technology', 'B.Ed Early Childhood Education']
        },
      ]
    },
    bsc: {
      title: 'B.Sc Programs',
      description: 'Bachelor of Science - Degree programs accredited by NUC (4 years)',
      color: 'orange',
      categories: [
        {
          title: 'Pure Sciences',
          programs: ['B.Sc Biology', 'B.Sc Chemistry', 'B.Sc Physics', 'B.Sc Mathematics', 'B.Sc Computer Science', 'B.Sc Statistics']
        },
        {
          title: 'Management Sciences',
          programs: ['B.Sc Business Administration', 'B.Sc Public Administration', 'B.Sc Accounting', 'B.Sc Banking & Finance', 'B.Sc Marketing']
        },
        {
          title: 'Social Sciences',
          programs: ['B.Sc Economics', 'B.Sc Political Science', 'B.Sc Sociology', 'B.Sc Psychology', 'B.Sc Mass Communication']
        },
        {
          title: 'Applied Sciences',
          programs: ['B.Sc Library & Information Science', 'B.Sc Educational Management', 'B.Sc Educational Planning', 'B.Sc Environmental Science']
        },
      ]
    }
  }

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; text: string; border: string; header: string; badge: string }> = {
      green: {
        bg: 'bg-green-100 dark:bg-green-900',
        text: 'text-green-700 dark:text-green-300',
        border: 'border-green-100 dark:border-green-800',
        header: 'bg-green-700 dark:bg-green-800',
        badge: 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
      },
      blue: {
        bg: 'bg-blue-100 dark:bg-blue-900',
        text: 'text-blue-700 dark:text-blue-300',
        border: 'border-blue-100 dark:border-blue-800',
        header: 'bg-blue-700 dark:bg-blue-800',
        badge: 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
      },
      purple: {
        bg: 'bg-purple-100 dark:bg-purple-900',
        text: 'text-purple-700 dark:text-purple-300',
        border: 'border-purple-100 dark:border-purple-800',
        header: 'bg-purple-700 dark:bg-purple-800',
        badge: 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300'
      },
      orange: {
        bg: 'bg-orange-100 dark:bg-orange-900',
        text: 'text-orange-700 dark:text-orange-300',
        border: 'border-orange-100 dark:border-orange-800',
        header: 'bg-orange-700 dark:bg-orange-800',
        badge: 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300'
      }
    }
    return colors[color] || colors.green
  }

  const currentProgram = programTypes[activeTab as keyof typeof programTypes]
  const colorClasses = getColorClasses(currentProgram.color)

  const programTabs = [
    { id: 'nce', label: 'NCE', fullLabel: 'Nigeria Certificate in Education' },
    { id: 'diploma', label: 'Diploma', fullLabel: 'National Diploma' },
    { id: 'bed', label: 'B.Ed', fullLabel: 'Bachelor of Education' },
    { id: 'bsc', label: 'B.Sc', fullLabel: 'Bachelor of Science' },
  ]

  return (
    <section id="programs" className="py-20 bg-white dark:bg-gray-900">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge className={`${colorClasses.bg} ${colorClasses.text} mb-3`}>Our Programs</Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
            Academic Programs Offered
          </h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            We offer comprehensive programs across multiple qualification levels, all accredited by relevant regulatory bodies.
          </p>
        </div>

        {/* Program Type Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {programTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? tab.id === 'nce' 
                    ? 'bg-green-600 text-white shadow-lg shadow-green-500/30'
                    : tab.id === 'diploma'
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : tab.id === 'bed'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                    : 'bg-orange-600 text-white shadow-lg shadow-orange-500/30'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              <span className="font-bold">{tab.label}</span>
              <span className="hidden sm:inline ml-1 text-sm opacity-90">- {tab.fullLabel}</span>
            </button>
          ))}
        </div>

        {/* Current Program Info */}
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{currentProgram.title}</h3>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">{currentProgram.description}</p>
        </div>

        {/* Programs Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {currentProgram.categories.map((category, index) => (
            <Card key={`${activeTab}-${index}`} className={`border-2 ${colorClasses.border} bg-white dark:bg-gray-800 transition-all duration-300 hover:shadow-lg`}>
              <CardHeader className={`${colorClasses.header} text-white rounded-t-lg`}>
                <CardTitle className="text-lg">{category.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ul className="space-y-2">
                  {category.programs.map((program, idx) => (
                    <li key={idx} className={`flex items-center gap-2 text-sm ${colorClasses.text} dark:text-gray-400`}>
                      <ChevronRight className={`w-4 h-4 ${colorClasses.text}`} />
                      {program}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Program Stats */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[
            { label: 'NCE Programs', count: '20+', color: 'text-green-600 dark:text-green-400' },
            { label: 'Diploma Programs', count: '15+', color: 'text-blue-600 dark:text-blue-400' },
            { label: 'B.Ed Programs', count: '18+', color: 'text-purple-600 dark:text-purple-400' },
            { label: 'B.Sc Programs', count: '20+', color: 'text-orange-600 dark:text-orange-400' }
          ].map((stat, idx) => (
            <div 
              key={idx}
              className="text-center p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/50"
            >
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Accreditation Info */}
        <div className="mt-12 text-center">
          <div className="inline-flex flex-wrap justify-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-700 dark:text-gray-300">NCCE Accredited (NCE)</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-700 dark:text-gray-300">NBTE Accredited (Diploma)</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-gray-700 dark:text-gray-300">NUC Accredited (Degrees)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Admission Section
function AdmissionSection() {
  return (
    <section id="admission" className="py-20 bg-green-800 dark:bg-gray-800 text-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge className="bg-yellow-500 text-black mb-3">Admission</Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Admission Requirements
          </h2>
          <p className="text-green-100 dark:text-gray-300 max-w-2xl mx-auto">
            Begin your journey to becoming a professional educator. Check the requirements and apply today.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="bg-white/10 dark:bg-gray-700/50 backdrop-blur border-white/20 dark:border-gray-600">
            <CardHeader>
              <CardTitle className="text-white">Entry Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-green-100 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <span>Minimum of 5 O&apos;Level credits including English and Mathematics</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <span>WAEC, NECO, or NABTEB results accepted</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <span>Relevant subjects for chosen course of study</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <span>JAMB UTME score (optional for some programs)</span>
                </li>
              </ul>
            </CardContent>
          </Card>
          <Card className="bg-white/10 dark:bg-gray-700/50 backdrop-blur border-white/20 dark:border-gray-600">
            <CardHeader>
              <CardTitle className="text-white">Application Process</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-green-100 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="w-6 h-6 rounded-full bg-yellow-500 text-black flex items-center justify-center text-sm font-bold">1</span>
                  <span>Create an account with your email</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-6 h-6 rounded-full bg-yellow-500 text-black flex items-center justify-center text-sm font-bold">2</span>
                  <span>Complete the application form</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-6 h-6 rounded-full bg-yellow-500 text-black flex items-center justify-center text-sm font-bold">3</span>
                  <span>Pay the ₦1,000 application fee</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-6 h-6 rounded-full bg-yellow-500 text-black flex items-center justify-center text-sm font-bold">4</span>
                  <span>Upload required documents</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
        <div className="text-center mt-10">
          <a href="/apply">
            <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold text-lg px-10">
              Start Application <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}

// Contact Section
function ContactSection() {
  return (
    <section id="contact" className="py-20 bg-gray-50 dark:bg-gray-800">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 mb-3">Contact Us</Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
            Get In Touch
          </h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Have questions? We are here to help. Reach out to us through any of the channels below.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <Card className="text-center p-6 bg-white dark:bg-gray-900 dark:border-gray-700">
            <Phone className="w-10 h-10 mx-auto text-green-700 dark:text-green-500 mb-3" />
            <h3 className="font-semibold mb-2 dark:text-white">Phone</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">+234 907 717 7717</p>
            <p className="text-gray-600 dark:text-gray-400 text-sm">+234 802 969 5230</p>
          </Card>
          <Card className="text-center p-6 bg-white dark:bg-gray-900 dark:border-gray-700">
            <Mail className="w-10 h-10 mx-auto text-green-700 dark:text-green-500 mb-3" />
            <h3 className="font-semibold mb-2 dark:text-white">Email</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">admissions@turathcollege.edu.ng</p>
            <p className="text-gray-600 dark:text-gray-400 text-sm">info@turathcollege.edu.ng</p>
          </Card>
          <Card className="text-center p-6 bg-white dark:bg-gray-900 dark:border-gray-700">
            <MapPin className="w-10 h-10 mx-auto text-green-700 dark:text-green-500 mb-3" />
            <h3 className="font-semibold mb-2 dark:text-white">Address</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Gwauron Dutse Opp. Custom Training Center, Kano</p>
            <p className="text-gray-600 dark:text-gray-400 text-sm">PMB 4393, Kano Nigeria</p>
          </Card>
        </div>
      </div>
    </section>
  )
}

// Footer
function Footer() {
  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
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
                <h3 className="font-bold">Turath College</h3>
                <p className="text-xs text-gray-400">Turath College of Education, Kano</p>
              </div>
            </div>
            <p className="text-sm text-gray-400">
              Building tomorrow&apos;s educators today through quality teacher education and professional development.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#about" className="hover:text-white transition">About Us</a></li>
              <li><a href="#programs" className="hover:text-white transition">Programs</a></li>
              <li><a href="#admission" className="hover:text-white transition">Admission</a></li>
              <li><a href="/apply" className="hover:text-white transition">Apply Now</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Portal Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="/student" className="hover:text-white transition">Student Portal</a></li>
              <li><a href="/admin" className="hover:text-white transition">Admin Portal</a></li>
              <li><a href="#" className="hover:text-white transition">Check Admission Status</a></li>
              <li><a href="#" className="hover:text-white transition">Payment Portal</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Office Hours</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Mon - Fri: 8:00 AM - 4:00 PM
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                +234 907 717 7717
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                info@turathcollege.edu.ng
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} Turath College of Education, Kano. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

// Main Page Component
export default function HomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Header />
      <NewsTicker />
      <HeroSection />
      <div className="container mx-auto px-4">
        <QuickInfoCards />
      </div>
      <div className="container mx-auto px-4 py-8">
        <AdmissionCountdown />
      </div>
      <StudentFlashCarousel />
      <SchoolEvents />
      <StatsSection />
      <AboutSection />
      <ProgramsSection />
      <AlumniTestimonials />
      <AdmissionSection />
      <ContactSection />
      <Footer />
      
      {/* Floating Admin Portal Button - Bottom Left */}
      <a 
        href="/admin" 
        className="fixed bottom-6 left-6 z-50 flex items-center gap-2 bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 group"
      >
        <Shield className="w-5 h-5" />
        <span className="hidden sm:inline font-medium">Admin Portal</span>
        <span className="sm:hidden font-medium text-sm">Admin</span>
      </a>
    </div>
  )
}
