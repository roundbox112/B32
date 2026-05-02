'use client'
import React from 'react'

export type BtnVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'success' | 'warning'
export type BtnSize = 'sm' | 'md' | 'lg'

interface BtnProps {
  children: React.ReactNode
  variant?: BtnVariant
  size?: BtnSize
  onClick?: (e: React.MouseEvent) => void
  disabled?: boolean
  style?: React.CSSProperties
  type?: 'button' | 'submit' | 'reset'
  title?: string
}

export function Btn({ children, variant = 'primary', size = 'md', onClick, disabled, style: extraStyle, type = 'button', title }: BtnProps) {
  const base: React.CSSProperties = {
    border: 'none', borderRadius: 6, cursor: disabled ? 'not-allowed' : 'pointer',
    fontFamily: 'inherit', fontWeight: 600, transition: 'all 0.15s',
    display: 'inline-flex', alignItems: 'center', gap: 6, opacity: disabled ? 0.5 : 1,
    padding: size === 'sm' ? '5px 10px' : size === 'lg' ? '10px 20px' : '7px 14px',
    fontSize: size === 'sm' ? 12 : size === 'lg' ? 14 : 13,
  }
  const variants: Record<BtnVariant, React.CSSProperties> = {
    primary: { background: '#2563EB', color: 'white' },
    secondary: { background: '#F1F5F9', color: '#334155', border: '1px solid #E2E8F0' },
    danger: { background: '#EF4444', color: 'white' },
    ghost: { background: 'transparent', color: '#2563EB', border: '1px solid #BFDBFE' },
    success: { background: '#16A34A', color: 'white' },
    warning: { background: '#D97706', color: 'white' },
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} title={title}
      style={{ ...base, ...variants[variant], ...extraStyle }}>
      {children}
    </button>
  )
}

type BadgeColor = 'gray' | 'blue' | 'green' | 'yellow' | 'red' | 'orange' | 'purple'

export function Badge({ children, color = 'gray' }: { children: React.ReactNode; color?: BadgeColor }) {
  const colors: Record<BadgeColor, { bg: string; text: string }> = {
    gray:   { bg: '#F1F5F9', text: '#475569' },
    blue:   { bg: '#EFF6FF', text: '#1D4ED8' },
    green:  { bg: '#F0FDF4', text: '#16A34A' },
    yellow: { bg: '#FEFCE8', text: '#CA8A04' },
    red:    { bg: '#FEF2F2', text: '#DC2626' },
    orange: { bg: '#FFF7ED', text: '#EA580C' },
    purple: { bg: '#F5F3FF', text: '#7C3AED' },
  }
  const c = colors[color] || colors.gray
  return (
    <span style={{ background: c.bg, color: c.text, borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', display: 'inline-block' }}>
      {children}
    </span>
  )
}

interface StatCardProps { label: string; value: string; sub?: string; color?: string; icon?: string }
export function StatCard({ label, value, sub, color = '#2563EB', icon }: StatCardProps) {
  return (
    <div style={{ background: 'white', borderRadius: 10, padding: '16px 20px', border: '1px solid #E2E8F0', flex: 1, minWidth: 150 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <p style={{ margin: 0, fontSize: 12, color: '#64748B', fontWeight: 500 }}>{label}</p>
        {icon && <span style={{ fontSize: 16, color, opacity: 0.7 }}>{icon}</span>}
      </div>
      <p style={{ margin: '6px 0 0', fontSize: 22, fontWeight: 700, color: '#0F172A', fontFamily: "'IBM Plex Mono', monospace" }}>{value}</p>
      {sub && <p style={{ margin: '3px 0 0', fontSize: 11, color: '#94A3B8' }}>{sub}</p>}
    </div>
  )
}

interface Column<T> {
  header: string
  key: string
  align?: 'left' | 'right' | 'center'
  render?: (value: any, row: T) => React.ReactNode
  thStyle?: React.CSSProperties
  tdStyle?: React.CSSProperties
}

interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  onRowClick?: (row: T) => void
  emptyText?: string
}

export function Table<T extends Record<string, any>>({ columns, data, onRowClick, emptyText = 'ไม่พบข้อมูล' }: TableProps<T>) {
  return (
    <div style={{ background: 'white', borderRadius: 10, border: '1px solid #E2E8F0', overflow: 'hidden' }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
              {columns.map((col, i) => (
                <th key={i} style={{ padding: '10px 14px', textAlign: col.align || 'left', fontWeight: 600, color: '#475569', fontSize: 12, whiteSpace: 'nowrap', ...col.thStyle }}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan={columns.length} style={{ textAlign: 'center', padding: '32px 16px', color: '#94A3B8', fontSize: 13 }}>{emptyText}</td></tr>
            ) : data.map((row, ri) => (
              <tr key={ri}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                style={{ borderBottom: '1px solid #F1F5F9', background: ri % 2 === 0 ? 'white' : '#FAFBFC', cursor: onRowClick ? 'pointer' : 'default', transition: 'background 0.1s' }}
                onMouseEnter={e => { if (onRowClick) (e.currentTarget as HTMLElement).style.background = '#EFF6FF' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ri % 2 === 0 ? 'white' : '#FAFBFC' }}
              >
                {columns.map((col, ci) => (
                  <td key={ci} style={{ padding: '9px 14px', color: '#1E293B', ...col.tdStyle, textAlign: col.align || 'left' }}>
                    {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder = 'ค้นหา...' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div style={{ position: 'relative' }}>
      <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: 13 }}>🔍</span>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ paddingLeft: 30, paddingRight: 10, height: 34, border: '1px solid #E2E8F0', borderRadius: 6, fontSize: 13, outline: 'none', background: 'white', width: 220, fontFamily: 'inherit', color: '#1E293B' }} />
    </div>
  )
}

interface SelectOption { value: string | number; label: string }
export function SelectInput({ value, onChange, options, style: extraStyle }: { value: string | number; onChange: (v: string) => void; options: SelectOption[]; style?: React.CSSProperties }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ height: 34, border: '1px solid #E2E8F0', borderRadius: 6, fontSize: 13, padding: '0 10px', background: 'white', outline: 'none', fontFamily: 'inherit', color: '#1E293B', cursor: 'pointer', ...extraStyle }}>
      {options.map((o, i) => <option key={i} value={o.value}>{o.label}</option>)}
    </select>
  )
}

export function Modal({ open, onClose, title, children, width = 520 }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; width?: number }) {
  if (!open) return null
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{ background: 'white', borderRadius: 12, width, maxWidth: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0F172A' }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', fontSize: 18, lineHeight: 1 }}>✕</button>
        </div>
        <div style={{ padding: '20px', overflowY: 'auto' }}>{children}</div>
      </div>
    </div>
  )
}

export function FormField({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>
        {label}{required && <span style={{ color: '#EF4444', marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  )
}

interface InputProps { value: string | number; onChange: (v: string) => void; type?: string; placeholder?: string; style?: React.CSSProperties; min?: number | string; max?: number | string; step?: number | string; disabled?: boolean }
export function Input({ value, onChange, type = 'text', placeholder, style: ex, min, max, step, disabled }: InputProps) {
  return (
    <input value={value} onChange={e => onChange(e.target.value)} type={type} placeholder={placeholder} min={min as any} max={max as any} step={step as any} disabled={disabled}
      style={{ width: '100%', height: 34, border: '1px solid #E2E8F0', borderRadius: 6, padding: '0 10px', fontSize: 13, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', color: '#1E293B', background: disabled ? '#F8FAFC' : 'white', ...ex }} />
  )
}

export function Textarea({ value, onChange, placeholder, rows = 3 }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
      style={{ width: '100%', border: '1px solid #E2E8F0', borderRadius: 6, padding: '8px 10px', fontSize: 13, fontFamily: 'inherit', outline: 'none', resize: 'vertical', boxSizing: 'border-box', color: '#1E293B' }} />
  )
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#0F172A' }}>{title}</h1>
        {subtitle && <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{actions}</div>}
    </div>
  )
}

export function MovTypeBadge({ type }: { type: string }) {
  const map: Record<string, [string, BadgeColor]> = {
    receive: ['รับเข้า', 'green'],
    sale: ['ขายออก', 'red'],
    adjust: ['ปรับยอด', 'blue'],
    damage: ['เสียหาย', 'orange'],
    return: ['คืนสินค้า', 'purple'],
  }
  const [label, color] = map[type] || [type, 'gray']
  return <Badge color={color as BadgeColor}>{label}</Badge>
}
