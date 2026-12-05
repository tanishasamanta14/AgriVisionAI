import { Info } from 'lucide-react'

/**
 * Subtle banner badge clarifying that sample UI data is displayed prior to
 * Supabase / AI model integration.
 */
function PreviewBadge({ label = 'Demo Preview Data (Pre-Supabase)' }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#166534]/20 bg-[#DCFCE7]/80 px-3 py-1 text-xs font-semibold text-[#166534]">
      <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}

export default PreviewBadge
