'use client'

import React, { useState } from 'react'
import { HiOutlineUser, HiOutlineBriefcase, HiOutlineMail, HiOutlineCurrencyDollar, HiOutlineClipboardCopy, HiOutlineCheck, HiOutlineDocumentSearch } from 'react-icons/hi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { copyToClipboard } from '@/lib/clipboard'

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

interface ResultsPanelProps {
  data: EmployeeData | null
  loading: boolean
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors ml-1"
      title={label ? `Copy ${label}` : 'Copy'}
    >
      {copied ? (
        <>
          <HiOutlineCheck className="h-3.5 w-3.5 text-green-500" />
          <span className="text-[10px] text-green-500 font-medium">Copied</span>
        </>
      ) : (
        <HiOutlineClipboardCopy className="h-3.5 w-3.5" />
      )}
    </button>
  )
}

function FieldRow({ label, value }: { label: string; value?: string }) {
  const displayValue = value || '--'
  return (
    <div className="flex items-start justify-between gap-2 py-1.5">
      <span className="text-xs text-muted-foreground font-medium flex-shrink-0">{label}</span>
      <div className="flex items-center gap-1 text-right min-w-0">
        <span className="text-sm text-foreground truncate">{displayValue}</span>
        {value && <CopyButton text={value} label={label} />}
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status?: string }) {
  if (!status) return null
  const lower = status.toLowerCase()
  const variant = lower === 'active' || lower === 'success' ? 'default' : lower === 'error' || lower === 'terminated' || lower === 'inactive' ? 'destructive' : 'secondary'
  return <Badge variant={variant} className="text-[10px] h-5">{status}</Badge>
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="bg-white/75 backdrop-blur-2xl border-white/20 shadow-sm rounded-2xl">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-4 w-28" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-5/6" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

export default function ResultsPanel({ data, loading }: ResultsPanelProps) {
  const [copyAllState, setCopyAllState] = useState(false)

  if (loading) return <LoadingSkeleton />

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
          <HiOutlineDocumentSearch className="h-8 w-8 text-muted-foreground/50" />
        </div>
        <h3 className="text-base font-semibold text-foreground mb-1">No Employee Data</h3>
        <p className="text-sm text-muted-foreground max-w-xs">Enter an employee ID above and click "Fetch Employee Data" to retrieve their records from Workday.</p>
      </div>
    )
  }

  const handleCopyAll = async () => {
    const success = await copyToClipboard(JSON.stringify(data, null, 2))
    if (success) {
      setCopyAllState(true)
      setTimeout(() => setCopyAllState(false), 2000)
    }
  }

  const cardClass = "bg-white/75 backdrop-blur-2xl border border-white/20 shadow-sm rounded-2xl"

  return (
    <div className="space-y-4">
      {/* Header with status and copy all */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-foreground">Employee Record</h2>
          <StatusBadge status={data?.status} />
          {data?.employee_id && (
            <span className="text-xs text-muted-foreground font-mono bg-muted/60 px-2 py-0.5 rounded-md">{data.employee_id}</span>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={handleCopyAll} className="h-8 text-xs rounded-lg gap-1.5">
          {copyAllState ? (
            <>
              <HiOutlineCheck className="h-3.5 w-3.5 text-green-500" />
              <span className="text-green-600">Copied</span>
            </>
          ) : (
            <>
              <HiOutlineClipboardCopy className="h-3.5 w-3.5" />
              Copy All Data
            </>
          )}
        </Button>
      </div>

      {/* Summary */}
      {data?.summary && (
        <div className={`${cardClass} p-4`}>
          <div className="text-xs font-medium text-muted-foreground mb-1.5">Summary</div>
          {renderMarkdown(data.summary)}
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Personal Info Card */}
        <Card className={cardClass}>
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <HiOutlineUser className="h-4 w-4 text-blue-600" />
              </div>
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4">
            <Separator className="mb-3 opacity-50" />
            <div className="space-y-0.5">
              <FieldRow label="Full Name" value={data?.personal_info?.name} />
              <FieldRow label="Date of Birth" value={data?.personal_info?.date_of_birth} />
              <FieldRow label="Gender" value={data?.personal_info?.gender} />
            </div>
          </CardContent>
        </Card>

        {/* Employment Details Card */}
        <Card className={cardClass}>
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <HiOutlineBriefcase className="h-4 w-4 text-amber-600" />
              </div>
              Employment Details
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4">
            <Separator className="mb-3 opacity-50" />
            <div className="space-y-0.5">
              <FieldRow label="Department" value={data?.employment_details?.department} />
              <FieldRow label="Job Title" value={data?.employment_details?.job_title} />
              <FieldRow label="Manager" value={data?.employment_details?.manager} />
              <FieldRow label="Hire Date" value={data?.employment_details?.hire_date} />
              <div className="flex items-start justify-between gap-2 py-1.5">
                <span className="text-xs text-muted-foreground font-medium flex-shrink-0">Status</span>
                <StatusBadge status={data?.employment_details?.employment_status} />
              </div>
              <div className="flex items-start justify-between gap-2 py-1.5">
                <span className="text-xs text-muted-foreground font-medium flex-shrink-0">Employee Type</span>
                <Badge variant="secondary" className="text-[10px] h-5">{data?.employment_details?.employee_type || '--'}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Info Card */}
        <Card className={cardClass}>
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <div className="w-7 h-7 rounded-lg bg-green-500/10 flex items-center justify-center">
                <HiOutlineMail className="h-4 w-4 text-green-600" />
              </div>
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4">
            <Separator className="mb-3 opacity-50" />
            <div className="space-y-0.5">
              <div className="flex items-start justify-between gap-2 py-1.5">
                <span className="text-xs text-muted-foreground font-medium flex-shrink-0">Email</span>
                <div className="flex items-center gap-1 text-right min-w-0">
                  {data?.contact_info?.email ? (
                    <a href={`mailto:${data.contact_info.email}`} className="text-sm text-primary hover:underline truncate">{data.contact_info.email}</a>
                  ) : (
                    <span className="text-sm text-foreground">--</span>
                  )}
                  {data?.contact_info?.email && <CopyButton text={data.contact_info.email} label="Email" />}
                </div>
              </div>
              <FieldRow label="Phone" value={data?.contact_info?.phone} />
              <FieldRow label="Address" value={data?.contact_info?.address} />
            </div>
          </CardContent>
        </Card>

        {/* Compensation & Status Card */}
        <Card className={cardClass}>
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <HiOutlineCurrencyDollar className="h-4 w-4 text-purple-600" />
              </div>
              Compensation & Status
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4">
            <Separator className="mb-3 opacity-50" />
            <div className="space-y-0.5">
              <FieldRow label="Pay Grade" value={data?.compensation_status?.pay_grade} />
              <FieldRow label="Employment Type" value={data?.compensation_status?.employment_type} />
              <div className="flex items-start justify-between gap-2 py-1.5">
                <span className="text-xs text-muted-foreground font-medium flex-shrink-0">Status</span>
                <StatusBadge status={data?.compensation_status?.status} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
