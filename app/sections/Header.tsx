'use client'

import { HiOutlineUserGroup } from 'react-icons/hi'
import { HiOutlineBars3 } from 'react-icons/hi2'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

interface HeaderProps {
  sidebarOpen: boolean
  onToggleSidebar: () => void
  useSampleData: boolean
  onToggleSampleData: (val: boolean) => void
}

export default function Header({ sidebarOpen, onToggleSidebar, useSampleData, onToggleSampleData }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-border/50 bg-white/70 backdrop-blur-xl">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="text-foreground/70 hover:text-foreground">
            <HiOutlineBars3 className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary/10">
              <HiOutlineUserGroup className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-foreground leading-tight">Workday Employee Data Fetcher</h1>
              <p className="text-xs text-muted-foreground leading-none mt-0.5">Retrieve employee records from Workday</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer select-none">Sample Data</Label>
          <Switch id="sample-toggle" checked={useSampleData} onCheckedChange={onToggleSampleData} />
        </div>
      </div>
    </header>
  )
}
