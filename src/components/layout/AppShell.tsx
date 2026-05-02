'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/dashboard', icon: '▦', label: 'แดชบอร์ด' },
  { href: '/products', icon: '☰', label: 'สินค้า (Product Master)' },
  { href: '/inventory', icon: '◫', label: 'สต็อคคงเหลือ' },
  { href: '/movements', icon: '⇅', label: 'ความเคลื่อนไหว Stock' },
  { href: '/orders/new', icon: '＋', label: 'สร้างใบสั่งโรงงาน' },
  { href: '/orders', icon: '◳', label: 'ประวัติใบสั่งซื้อ' },
  { href: '/receive', icon: '↓', label: 'รับสินค้าเข้า Stock' },
  { href: '/report', icon: '▤', label: 'รายงานต้นทุนรายเดือน' },
  { href: '/suppliers', icon: '🏭', label: 'จัดการ Supplier' },
]

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  const currentLabel = NAV_ITEMS.find(n => {
    if (n.href === '/orders/new') return pathname === '/orders/new'
    if (n.href === '/orders') return pathname === '/orders' || (pathname.startsWith('/orders') && pathname !== '/orders/new')
    return pathname.startsWith(n.href)
  })?.label || ''

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#F1F5F9', fontFamily: "'IBM Plex Sans Thai', 'Sarabun', sans-serif" }}>
      {/* Sidebar */}
      <aside style={{
        width: collapsed ? 56 : 232, minWidth: collapsed ? 56 : 232,
        background: '#0F172A', display: 'flex', flexDirection: 'column',
        transition: 'width 0.2s ease, min-width 0.2s ease', overflow: 'hidden', zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ padding: collapsed ? '16px 12px' : '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: 10, minHeight: 56 }}>
          <div style={{ width: 28, height: 28, background: '#2563EB', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ color: 'white', fontWeight: 700, fontSize: 13, letterSpacing: -0.5 }}>RB</span>
          </div>
          {!collapsed && <span style={{ color: 'white', fontWeight: 700, fontSize: 14, letterSpacing: 0.2, whiteSpace: 'nowrap' }}>Roundbox Stock</span>}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 0', overflowY: 'auto', overflowX: 'hidden' }}>
          {NAV_ITEMS.map(item => {
            const active = item.href === '/orders/new'
              ? pathname === '/orders/new'
              : item.href === '/orders'
              ? pathname === '/orders'
              : pathname.startsWith(item.href)
            return (
              <Link key={item.href} href={item.href} title={collapsed ? item.label : ''}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                  padding: collapsed ? '9px 16px' : '9px 20px',
                  background: active ? 'rgba(37,99,235,0.18)' : 'transparent',
                  borderLeft: active ? '3px solid #2563EB' : '3px solid transparent',
                  textDecoration: 'none', transition: 'background 0.15s',
                }}>
                <span style={{ fontSize: 15, color: active ? '#60A5FA' : '#94A3B8', flexShrink: 0, width: 18, textAlign: 'center' }}>{item.icon}</span>
                {!collapsed && <span style={{ color: active ? '#E2E8F0' : '#94A3B8', fontSize: 13, whiteSpace: 'nowrap', fontWeight: active ? 600 : 400 }}>{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(!collapsed)}
          style={{ padding: '12px 16px', background: 'transparent', border: 'none', borderTop: '1px solid rgba(255,255,255,0.07)', cursor: 'pointer', color: '#64748B', fontSize: 13, textAlign: collapsed ? 'center' : 'right', display: 'flex', justifyContent: collapsed ? 'center' : 'flex-end' }}>
          <span>{collapsed ? '▷' : '◁'}</span>
        </button>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Top bar */}
        <header style={{ height: 52, background: 'white', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', padding: '0 24px', gap: 12, flexShrink: 0 }}>
          <span style={{ fontSize: 13, color: '#64748B' }}>{currentLabel}</span>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: '#94A3B8', fontFamily: 'monospace' }}>
              {new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
        </header>
        <div style={{ flex: 1, overflow: 'auto' }}>{children}</div>
      </main>
    </div>
  )
}
