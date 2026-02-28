'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Badge } from '@/components/ui/badge'
import Header from './sections/Header'
import HistorySidebar from './sections/HistorySidebar'
import InputSection from './sections/InputSection'
import ResultsPanel from './sections/ResultsPanel'

// --- Types ---
interface PersonalInfo {
  name?: string
  date_of_birth?: string
  gender?: string
}

interface EmploymentDetails {
  department?: string
  job_title?: string
  manager?: string
  hire_date?: string
  employment_status?: string
  employee_type?: string
}

interface ContactInfo {
  email?: string
  phone?: string
  address?: string
}

interface CompensationStatus {
  pay_grade?: string
  employment_type?: string
  status?: string
}

interface EmployeeData {
  status?: string
  employee_id?: string
  personal_info?: PersonalInfo
  employment_details?: EmploymentDetails
  contact_info?: ContactInfo
  compensation_status?: CompensationStatus
  error_message?: string
  summary?: string
}

interface HistoryItem {
  id: string
  employee_id: string
  employee_name: string
  timestamp: string
  data: EmployeeData
}

// --- Constants ---
const AGENT_ID = '69a25d9d0a6394e18d88a083'
const HISTORY_KEY = 'workday-employee-history'

const SAMPLE_DATA: EmployeeData = {
  status: 'success',
  employee_id: 'EMP-10042',
  personal_info: {
    name: 'Sarah J. Mitchell',
    date_of_birth: '1988-03-15',
    gender: 'Female',
  },
  employment_details: {
    department: 'Engineering',
    job_title: 'Senior Software Engineer',
    manager: 'James Kowalski',
    hire_date: '2019-06-10',
    employment_status: 'Active',
    employee_type: 'Full-Time',
  },
  contact_info: {
    email: 'sarah.mitchell@company.com',
    phone: '+1 (415) 555-0198',
    address: '742 Innovation Way, San Francisco, CA 94107',
  },
  compensation_status: {
    pay_grade: 'L5',
    employment_type: 'Salaried',
    status: 'Active',
  },
  summary: 'Sarah J. Mitchell is a Senior Software Engineer in the Engineering department, reporting to James Kowalski. She has been with the company since June 2019 and is currently an active full-time salaried employee at pay grade L5.',
}

const THEME_VARS = {
  '--background': '210 20% 97%',
  '--foreground': '222.2 84% 4.9%',
  '--card': '0 0% 100%',
  '--card-foreground': '222.2 84% 4.9%',
  '--primary': '222.2 47.4% 11.2%',
  '--primary-foreground': '210 40% 98%',
  '--secondary': '210 40% 96.1%',
  '--secondary-foreground': '222.2 47.4% 11.2%',
  '--muted': '210 40% 96.1%',
  '--muted-foreground': '215.4 16.3% 46.9%',
  '--accent': '210 40% 94%',
  '--accent-foreground': '222.2 47.4% 11.2%',
  '--destructive': '0 84.2% 60.2%',
  '--destructive-foreground': '210 40% 98%',
  '--border': '214.3 31.8% 91.4%',
  '--input': '214.3 31.8% 91.4%',
  '--ring': '222.2 84% 4.9%',
  '--radius': '0.875rem',
} as React.CSSProperties

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Page ---
export default function Page() {
  const [employeeId, setEmployeeId] = useState('')
  const [loading, setLoading] = useState(false)
  const [employeeData, setEmployeeData] = useState<EmployeeData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [useSampleData, setUseSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // Save history to localStorage
  const saveHistory = useCallback((items: HistoryItem[]) => {
    setHistory(items)
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items))
    } catch {
      // ignore
    }
  }, [])

  const addToHistory = useCallback(
    (item: HistoryItem) => {
      setHistory((prev) => {
        const filtered = prev.filter((h) => h.employee_id !== item.employee_id)
        const updated = [item, ...filtered].slice(0, 50)
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
        } catch {
          // ignore
        }
        return updated
      })
    },
    []
  )

  // Toggle sample data
  useEffect(() => {
    if (useSampleData) {
      setEmployeeId('EMP-10042')
      setEmployeeData(SAMPLE_DATA)
      setError(null)
    } else {
      setEmployeeId('')
      setEmployeeData(null)
      setError(null)
    }
  }, [useSampleData])

  // Fetch employee data
  const fetchEmployeeData = useCallback(
    async (id?: string) => {
      const targetId = id || employeeId.trim()
      if (!targetId) return

      setLoading(true)
      setError(null)
      setEmployeeData(null)
      setActiveAgentId(AGENT_ID)

      try {
        const result = await callAIAgent(
          `Fetch complete employee data for employee ID: ${targetId}. Return all available employee information including personal details, employment details, contact information, and compensation status.`,
          AGENT_ID
        )

        if (result.success && result.response) {
          const parsed = parseLLMJson(result.response?.result)
          if (parsed && parsed?.status !== 'error') {
            setEmployeeData(parsed as EmployeeData)
            addToHistory({
              id: Date.now().toString(),
              employee_id: targetId,
              employee_name: parsed?.personal_info?.name || 'Unknown',
              timestamp: new Date().toISOString(),
              data: parsed as EmployeeData,
            })
          } else {
            setError(parsed?.error_message || 'Failed to fetch employee data')
          }
        } else {
          setError(result.error || 'Failed to fetch employee data')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      } finally {
        setLoading(false)
        setActiveAgentId(null)
      }
    },
    [employeeId, addToHistory]
  )

  const handleSelectHistory = useCallback((item: HistoryItem) => {
    setEmployeeId(item.employee_id)
    setEmployeeData(item.data)
    setError(null)
    setUseSampleData(false)
  }, [])

  const handleClearHistory = useCallback(() => {
    saveHistory([])
  }, [saveHistory])

  const handleRetry = useCallback(() => {
    fetchEmployeeData()
  }, [fetchEmployeeData])

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 text-foreground">
        <Header
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((p) => !p)}
          useSampleData={useSampleData}
          onToggleSampleData={setUseSampleData}
        />

        <HistorySidebar
          open={sidebarOpen}
          history={history}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectItem={handleSelectHistory}
          onClearHistory={handleClearHistory}
          activeEmployeeId={employeeData?.employee_id ?? null}
        />

        <main
          className={`pt-20 pb-10 px-4 md:px-8 transition-all duration-300 ease-in-out ${sidebarOpen ? 'ml-64' : 'ml-0'}`}
        >
          <div className="max-w-5xl mx-auto space-y-6">
            <InputSection
              employeeId={employeeId}
              onEmployeeIdChange={setEmployeeId}
              onFetch={() => fetchEmployeeData()}
              loading={loading}
              error={error}
              onRetry={handleRetry}
            />

            <ResultsPanel data={employeeData} loading={loading} />

            {/* Agent Status */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 rounded-2xl p-4 mt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Agent Status</h3>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">Employee Data Fetch Agent</p>
                  <p className="text-xs text-muted-foreground">Retrieves employee records via Workday integration</p>
                </div>
                <Badge variant={activeAgentId ? 'default' : 'secondary'} className="ml-auto flex-shrink-0 text-[10px] h-5">
                  {activeAgentId ? 'Processing' : 'Ready'}
                </Badge>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
