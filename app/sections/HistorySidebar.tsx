'use client'

import { HiOutlineSearch, HiOutlineClock, HiOutlineTrash } from 'react-icons/hi'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

interface HistoryItem {
  id: string
  employee_id: string
  employee_name: string
  timestamp: string
  data: Record<string, any>
}

interface HistorySidebarProps {
  open: boolean
  history: HistoryItem[]
  searchQuery: string
  onSearchChange: (val: string) => void
  onSelectItem: (item: HistoryItem) => void
  onClearHistory: () => void
  activeEmployeeId: string | null
}

export default function HistorySidebar({
  open,
  history,
  searchQuery,
  onSearchChange,
  onSelectItem,
  onClearHistory,
  activeEmployeeId,
}: HistorySidebarProps) {
  const filteredHistory = Array.isArray(history)
    ? history.filter((item) => {
        const q = searchQuery.toLowerCase()
        return (
          (item?.employee_id ?? '').toLowerCase().includes(q) ||
          (item?.employee_name ?? '').toLowerCase().includes(q)
        )
      })
    : []

  const formatTime = (ts: string) => {
    if (!ts) return ''
    try {
      const d = new Date(ts)
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ts
    }
  }

  return (
    <aside
      className={`fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] bg-white/80 backdrop-blur-xl border-r border-border/50 transition-all duration-300 ease-in-out ${open ? 'w-64 translate-x-0' : 'w-0 -translate-x-64'}`}
      style={{ overflow: 'hidden' }}
    >
      <div className="flex flex-col h-full w-64">
        <div className="p-3 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">History</h2>
            {filteredHistory.length > 0 && (
              <Button variant="ghost" size="icon" onClick={onClearHistory} className="h-7 w-7 text-muted-foreground hover:text-destructive" title="Clear history">
                <HiOutlineTrash className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
          <div className="relative">
            <HiOutlineSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search history..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-8 h-8 text-xs bg-muted/50 border-border/50"
            />
          </div>
        </div>
        <Separator className="opacity-50" />
        <ScrollArea className="flex-1 px-2 py-1">
          {filteredHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center px-4">
              <HiOutlineClock className="h-8 w-8 text-muted-foreground/40 mb-2" />
              <p className="text-xs text-muted-foreground">{searchQuery ? 'No results found' : 'No lookup history yet'}</p>
            </div>
          ) : (
            <div className="space-y-1 py-1">
              {filteredHistory.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors text-xs group ${activeEmployeeId === item.employee_id ? 'bg-primary/10 text-primary' : 'hover:bg-muted/70 text-foreground'}`}
                >
                  <div className="font-medium truncate">{item?.employee_name || 'Unknown'}</div>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-muted-foreground truncate">{item?.employee_id ?? ''}</span>
                    <span className="text-muted-foreground/70 text-[10px] flex-shrink-0 ml-2">{formatTime(item?.timestamp ?? '')}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </aside>
  )
}
