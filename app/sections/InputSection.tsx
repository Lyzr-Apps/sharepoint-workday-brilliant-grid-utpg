'use client'

import { HiOutlineSearch, HiOutlineCheck, HiOutlineExclamationCircle } from 'react-icons/hi'
import { Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface InputSectionProps {
  employeeId: string
  onEmployeeIdChange: (val: string) => void
  onFetch: () => void
  loading: boolean
  error: string | null
  onRetry: () => void
}

export default function InputSection({
  employeeId,
  onEmployeeIdChange,
  onFetch,
  loading,
  error,
  onRetry,
}: InputSectionProps) {
  const isValid = employeeId.trim().length > 0

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && isValid && !loading) {
      onFetch()
    }
  }

  return (
    <div className="space-y-3">
      <div className="bg-white/75 backdrop-blur-2xl border border-white/20 rounded-2xl p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-foreground mb-3">Lookup Employee</h2>
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Enter Employee ID (e.g., EMP-10042)"
              value={employeeId}
              onChange={(e) => onEmployeeIdChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="pl-10 pr-9 h-11 bg-muted/30 border-border/50 rounded-xl text-sm"
              disabled={loading}
            />
            {employeeId.length > 0 && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {isValid ? (
                  <HiOutlineCheck className="h-4 w-4 text-green-500" />
                ) : (
                  <HiOutlineExclamationCircle className="h-4 w-4 text-amber-500" />
                )}
              </div>
            )}
          </div>
          <Button
            onClick={onFetch}
            disabled={!isValid || loading}
            className="h-11 px-6 rounded-xl font-medium text-sm"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Fetching...
              </>
            ) : (
              'Fetch Employee Data'
            )}
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 flex items-start gap-3">
          <HiOutlineExclamationCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-destructive">Error</p>
            <p className="text-xs text-destructive/80 mt-0.5">{error}</p>
          </div>
          <Button variant="outline" size="sm" onClick={onRetry} className="flex-shrink-0 text-xs h-8 rounded-lg border-destructive/30 text-destructive hover:bg-destructive/10">
            Retry
          </Button>
        </div>
      )}
    </div>
  )
}
