"use client"

import { useState, useEffect } from "react"
import { signOut } from "next-auth/react"
import { useRouter } from "next/navigation"

interface Estate {
  id: string
  name: string
  address: string | null
  _count: { managers: number; residents: number }
}

interface DashboardStats {
  totalResidents: number
  totalBilled: number
  totalPaid: number
  totalPending: number
  totalOverdue: number
  totalVisitors: number
  checkedInVisitors: number
  checkedOutVisitors: number
  preRegisteredVisitors: number
  recentInvoices: any[]
  recentVisitors: any[]
  recentAnnouncements: any[]
  monthlyStats: { month: string; billed: number; paid: number }[]
}

export default function AggregatorDashboard() {
  const [estates, setEstates] = useState<Estate[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [role, setRole] = useState("")
  const [user, setUser] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const [activeTab, setActiveTab] = useState<"estates" | "invoices" | "visitors">("estates")
  const [activeDrawer, setActiveDrawer] = useState<"estate" | "manager" | null>(null)

  const [estateForm, setEstateForm] = useState({ name: "", address: "" })
  const [managerForm, setManagerForm] = useState({ firstName: "", lastName: "", email: "", password: "", estateId: "" })
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const router = useRouter()

  useEffect(() => {
    fetchInitialData()
  }, [])

  const fetchInitialData = async () => {
    try {
      const res = await fetch("/api/portal/estates")
      if (res.status === 401) return router.push("/login")

      const data = await res.json()
      if (Array.isArray(data)) setEstates(data)

      const userRes = await fetch("/api/auth/me")
      const userData = await userRes.json()
      if (userData.user) {
        setUser(userData.user)
        setRole(userData.user.role)
      }

      const statsRes = await fetch("/api/portal/dashboard")
      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      }
    } catch (err) {
      console.error("Aggregator Dashboard data load error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleEstateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setProcessing(true)
    setError("")

    try {
      const res = await fetch("/api/portal/estates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(estateForm),
      })
      if (!res.ok) throw new Error("Failed to create estate")

      setEstateForm({ name: "", address: "" })
      setActiveDrawer(null)
      fetchInitialData()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setProcessing(false)
    }
  }

  const handleManagerSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setProcessing(true)
    setError("")

    try {
      const res = await fetch("/api/portal/managers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(managerForm),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to onboard manager")

      setManagerForm({ firstName: "", lastName: "", email: "", password: "", estateId: "" })
      setActiveDrawer(null)
      fetchInitialData()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setProcessing(false)
    }
  }

  const generateBilledPath = () => {
    if (!stats || !stats.monthlyStats || stats.monthlyStats.length === 0) {
      return "M 10 90 L 50 120 L 90 40 L 130 90 L 170 50 L 210 70 L 250 110 L 290 80 L 330 110 L 370 70 L 410 110 L 450 120"
    }
    const maxVal = Math.max(...stats.monthlyStats.map(s => s.billed), 1000)
    const points = stats.monthlyStats.map((s, idx) => {
      const x = 10 + idx * 40
      const y = 130 - (s.billed / maxVal) * 100
      return `${idx === 0 ? "M" : "L"} ${x} ${y}`
    })
    return points.join(" ")
  }

  const generatePaidPath = () => {
    if (!stats || !stats.monthlyStats || stats.monthlyStats.length === 0) {
      return "M 10 90 L 50 120 L 90 100 L 130 110 L 170 60 L 210 90 L 250 50 L 290 95 L 330 60 L 370 120 L 410 80 L 450 120"
    }
    const maxVal = Math.max(...stats.monthlyStats.map(s => s.paid), 1000)
    const points = stats.monthlyStats.map((s, idx) => {
      const x = 10 + idx * 40
      const y = 130 - (s.paid / maxVal) * 100
      return `${idx === 0 ? "M" : "L"} ${x} ${y}`
    })
    return points.join(" ")
  }

  const getVisitorStrokeDash = () => {
    if (!stats || stats.totalVisitors === 0) return "0 220"
    const ratio = stats.checkedInVisitors / stats.totalVisitors
    const dash = Math.round(ratio * 220)
    return `${dash} ${220 - dash}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center text-black font-mono font-bold text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-black border-t-[#FF4F00] animate-spin"></div>
          <span className="uppercase tracking-widest text-black text-xs">Loading Console...</span>
        </div>
      </div>
    )
  }

  const displayFirstName = user?.firstName || "Sophia"
  const displayLastName = user?.lastName || "Admin"

  const filteredEstates = estates.filter(e =>
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (e.address && e.address.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const filteredInvoices = stats?.recentInvoices.filter(inv =>
    inv.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    `${inv.resident?.firstName} ${inv.resident?.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  const filteredVisitors = stats?.recentVisitors.filter(vis =>
    vis.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vis.qrCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    `${vis.resident?.firstName} ${vis.resident?.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  return (
    <div className="flex min-h-screen relative overflow-x-hidden">
      
      {/* ── DRAWERS BACKDROP ────────────────────────────────────────── */}
      {activeDrawer && (
        <div
          className="fixed inset-0 bg-[#0f172a]/20 backdrop-blur-sm z-50 transition-opacity duration-300"
          onClick={() => setActiveDrawer(null)}
        />
      )}

      {/* ── DRAWER: ADD ESTATE ──────────────────────────────────────── */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-black z-50 transform transition-transform duration-300 ease-out p-8 flex flex-col justify-between font-mono ${activeDrawer === "estate" ? "translate-x-0" : "translate-x-full"}`}>
        <div>
          <div className="flex justify-between items-center mb-8 border-b border-black pb-4">
            <div>
              <span className="text-[10px] font-bold text-black tracking-widest uppercase block mb-1">AGGREGATION SYSTEM</span>
              <h2 className="text-xl font-bold text-black uppercase">Register Estate</h2>
            </div>
            <button onClick={() => setActiveDrawer(null)} className="text-black hover:text-[#FF4F00] text-3xl font-light leading-none transition-colors">&times;</button>
          </div>
          
          <form onSubmit={handleEstateSubmit} className="space-y-6">
            {error && (
              <div className="p-3 text-xs font-bold text-[#FF4F00] border border-[#FF4F00] uppercase">
                [ ERROR: {error} ]
              </div>
            )}
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-black uppercase tracking-widest mb-2">Estate Name</label>
                <input
                  required
                  className="w-full bg-white border border-black p-3 text-sm font-bold text-black outline-none focus:border-[#FF4F00] transition-colors"
                  placeholder="e.g. PINECREST RIDGE"
                  value={estateForm.name}
                  onChange={(e) => setEstateForm({...estateForm, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-black uppercase tracking-widest mb-2">Physical Address</label>
                <textarea
                  required
                  className="w-full bg-white border border-black p-3 text-sm font-bold text-black outline-none focus:border-[#FF4F00] transition-colors min-h-[100px] resize-none"
                  placeholder="e.g. BLOCK 5, WATERFRONT DRIVE"
                  value={estateForm.address || ""}
                  onChange={(e) => setEstateForm({...estateForm, address: e.target.value})}
                />
              </div>
              <button disabled={processing} className="w-full p-4 bg-black text-white font-bold uppercase tracking-widest hover:bg-[#FF4F00] transition-colors border border-black disabled:bg-gray-400 disabled:border-gray-400">
                {processing ? "REGISTERING..." : "REGISTER ESTATE NODE"}
              </button>
            </div>
          </form>
        </div>

        <div className="text-[10px] text-black font-bold tracking-widest uppercase text-center border-t border-black pt-4">
          [ ESM SECURED NETWORK ]
        </div>
      </div>

      {/* ── DRAWER: ONBOARD OPERATOR ────────────────────────────────── */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-[#e2e8f0] z-50 transform transition-transform duration-500 ease-out shadow-2xl p-8 flex flex-col justify-between ${activeDrawer === "manager" ? "translate-x-0" : "translate-x-full"}`}>
        <div>
          <div className="flex justify-between items-center mb-8">
            <div>
              <span className="text-[10px] font-bold text-[#64748b] tracking-widest uppercase block mb-1">CENSUS DELEGATION</span>
              <h2 className="serif-font text-2xl font-bold text-[#0f172a]">Assign Operator</h2>
            </div>
            <button onClick={() => setActiveDrawer(null)} className="text-slate-400 hover:text-slate-900 text-3xl font-light leading-none">&times;</button>
          </div>
          
          <form onSubmit={handleManagerSubmit} className="space-y-5">
            {error && (
              <div className="p-3 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded">
                {error}
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-[#0f172a] uppercase tracking-widest mb-2">Target Estate Node</label>
                <select
                  required
                  className="swiss-input appearance-none bg-no-repeat bg-[right_16px_center]"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23475569'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundSize: '16px' }}
                  value={managerForm.estateId}
                  onChange={(e) => setManagerForm({...managerForm, estateId: e.target.value})}
                >
                  <option value="">Select estate node...</option>
                  {estates.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-[#0f172a] uppercase tracking-widest mb-2">First Name</label>
                  <input
                    required
                    className="swiss-input"
                    placeholder="John"
                    value={managerForm.firstName}
                    onChange={(e) => setManagerForm({...managerForm, firstName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#0f172a] uppercase tracking-widest mb-2">Last Name</label>
                  <input
                    required
                    className="swiss-input"
                    placeholder="Doe"
                    value={managerForm.lastName}
                    onChange={(e) => setManagerForm({...managerForm, lastName: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#0f172a] uppercase tracking-widest mb-2">Email Address</label>
                <input
                  required
                  type="email"
                  className="swiss-input"
                  placeholder="operator@esm.io"
                  value={managerForm.email}
                  onChange={(e) => setManagerForm({...managerForm, email: e.target.value})}
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-[10px] font-bold text-[#0f172a] uppercase tracking-widest">Initial Password</label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[10px] font-semibold text-[#64748b] hover:text-[#0f172a]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  className="swiss-input"
                  placeholder="••••••••"
                  value={managerForm.password}
                  onChange={(e) => setManagerForm({...managerForm, password: e.target.value})}
                />
              </div>
              <button disabled={processing} className="swiss-btn mt-4 w-full">
                {processing ? "Assigning..." : "Assign Professional Operator"}
              </button>
            </div>
          </form>
        </div>

        <div className="text-[11px] text-[#94a3b8] font-bold tracking-widest uppercase text-center border-t border-[#e2e8f0] pt-4">
          ESM SECURED OPERATIONAL CENSUS
        </div>
      </div>

      {/* ── LEFT SIDEBAR: STRICT BRUTALIST NAV ──────────────────── */}
      <aside className="w-64 bg-white border-r border-black min-h-screen flex flex-col justify-between p-6 shrink-0 relative z-30 font-mono">
        <div className="space-y-12">
          {/* Brutalist Header */}
          <div className="flex items-center gap-3 border-b border-black pb-4">
            <div className="w-9 h-9 bg-black border border-black flex items-center justify-center shrink-0">
              <span className="text-[#FF4F00] font-extrabold text-sm tracking-widest">E</span>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight text-black leading-none uppercase">ESM PRO</span>
              <span className="text-[9px] text-[#FF4F00] font-bold uppercase tracking-widest mt-1">[ CORE ]</span>
            </div>
          </div>

          <nav className="space-y-2">
             <button className="w-full flex items-center justify-between px-3 py-3 bg-black text-white font-bold text-xs border border-black transition-colors hover:text-[#FF4F00]">
                <div className="flex items-center gap-3">
                   <svg className="w-4 h-4 text-[#FF4F00]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                   </svg>
                   <span className="uppercase tracking-widest">Dashboard</span>
                </div>
                <span className="text-[#FF4F00] font-bold text-[9px]">&gt;</span>
             </button>

             <div className="w-full h-[1px] bg-black my-6" />

             <span className="text-[10px] text-black block px-3 mb-3 font-bold uppercase tracking-widest">[ ACTIVE NODES ]</span>

             <button onClick={() => setActiveDrawer("estate")} className="w-full flex items-center justify-between px-3 py-3 text-black hover:text-white font-bold text-xs bg-white hover:bg-black border border-transparent hover:border-black transition-colors">
                <div className="flex items-center gap-3 uppercase tracking-widest">
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 4v16m8-8H4"></path>
                   </svg>
                   <span>Onboard Estate</span>
                </div>
             </button>

             <button onClick={() => setActiveDrawer("manager")} className="w-full flex items-center justify-between px-3 py-3 text-black hover:text-white font-bold text-xs bg-white hover:bg-black border border-transparent hover:border-black transition-colors mt-2">
                <div className="flex items-center gap-3 uppercase tracking-widest">
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 4v16m8-8H4"></path>
                   </svg>
                   <span>Onboard Operator</span>
                </div>
             </button>
          </nav>
        </div>

        <div className="space-y-2 border-t border-black pt-6 text-black">
           <div className="text-[10px] font-bold tracking-widest uppercase px-3.5 mb-2">[ SYSTEM SECURE ]</div>
           
           <button
             onClick={() => signOut()}
             className="w-full flex items-center gap-3 px-3.5 py-3 text-black hover:bg-[#FF4F00] hover:text-white border border-transparent hover:border-black font-bold text-xs transition-colors uppercase tracking-widest text-left"
           >
             <span>[ SIGN OUT ]</span>
           </button>
        </div>
      </aside>

      {/* ── MAIN WORKSPACE CONTENT ─────────────────────────────────── */}
      <main className="flex-1 min-h-screen overflow-y-auto px-8 py-6 flex flex-col justify-between">
         <div>
           {/* Top Header Row */}
           <header className="flex justify-between items-center mb-10 gap-4 font-mono">
              <div className="relative w-full max-w-md">
                <span className="absolute inset-y-0 left-4 flex items-center text-black">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="SEARCH CONSOLIDATED DATABASE..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-black p-3 pl-11 text-sm font-bold text-black outline-none focus:border-[#FF4F00] transition-colors uppercase placeholder:text-gray-400"
                />
              </div>

              <div className="flex items-center gap-4">
                 <div className="flex items-center gap-3 pl-4">
                    <div className="w-10 h-10 border border-black bg-white text-black font-extrabold text-sm flex items-center justify-center select-none shadow-[2px_2px_0px_#FF4F00]">
                       <span>{displayFirstName[0]}</span>
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-bold text-black tracking-tight uppercase">{displayFirstName}</span>
                      <span className="text-[9px] text-[#FF4F00] font-bold uppercase tracking-widest">[ {role} ]</span>
                    </div>
                 </div>
              </div>
           </header>

           {/* Core Grid */}
           <div className="space-y-8">
              {/* Brutalist Welcome Panel */}
              <section className="bg-white border border-black p-8 md:p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative overflow-hidden font-mono shadow-[4px_4px_0px_#FF4F00]">
                 <div className="max-w-xl z-10">
                    <span className="text-[10px] font-bold text-[#FF4F00] tracking-widest uppercase block mb-2">[ OPERATIONAL CONSOLE ]</span>
                    <h1 className="text-3xl font-bold tracking-tight text-black leading-tight uppercase">
                      Welcome, <span className="bg-black text-white px-2 py-1">{displayFirstName} {displayLastName}</span>
                    </h1>
                    <p className="text-xs text-black font-bold mt-4 leading-relaxed max-w-md uppercase tracking-wider">
                      Unifying property realms. Streamlining ledger aggregation. Absolute secure oversight.
                    </p>

                    <div className="mt-8 flex flex-wrap gap-4">
                         <button
                           onClick={() => setActiveDrawer("estate")}
                           className="px-6 py-3 bg-black text-white font-bold text-xs uppercase tracking-widest border border-black hover:bg-[#FF4F00] transition-colors shadow-[2px_2px_0px_black] hover:shadow-none hover:translate-y-[2px] hover:translate-x-[2px]"
                         >
                           + Register Estate
                         </button>
                         <button
                           onClick={() => setActiveDrawer("manager")}
                           className="px-6 py-3 bg-white text-black font-bold text-xs uppercase tracking-widest border border-black hover:bg-black hover:text-white transition-colors shadow-[2px_2px_0px_black] hover:shadow-none hover:translate-y-[2px] hover:translate-x-[2px]"
                         >
                           + Onboard Operator
                         </button>
                      </div>
                 </div>

                 <div className="w-24 h-24 shrink-0 select-none hidden lg:block relative text-black">
                   <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
                      <rect x="5" y="5" width="90" height="90" stroke="currentColor" strokeWidth="2" />
                      <rect x="20" y="20" width="60" height="60" stroke="#FF4F00" strokeWidth="2" strokeDasharray="4 4" />
                      <line x1="50" y1="5" x2="50" y2="95" stroke="currentColor" strokeWidth="2" />
                      <line x1="5" y1="50" x2="95" y2="50" stroke="currentColor" strokeWidth="2" />
                   </svg>
                 </div>
              </section>

              {/* Monospace Elegant LEDGER Stats Grid */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-mono">
                 <div className="bg-white border border-black p-5 flex flex-col justify-between min-h-[120px]">
                    <div>
                      <span className="text-[10px] font-bold text-black block mb-1.5 uppercase tracking-wider">Estates Networked</span>
                      <div className="flex items-baseline gap-2">
                         <span className="text-3xl font-extrabold tracking-tight text-black">{estates.length}</span>
                         <span className="text-[9px] text-[#FF4F00] font-bold uppercase tracking-wider">[ Active ]</span>
                      </div>
                    </div>
                    <span className="text-[9px] text-gray-500 block font-bold uppercase tracking-widest border-t border-black pt-2 mt-4">Node Registers</span>
                 </div>

                 <div className="bg-white border border-black p-5 flex flex-col justify-between min-h-[120px]">
                    <div>
                      <span className="text-[10px] font-bold text-black block mb-1.5 uppercase tracking-wider">Residents Managed</span>
                      <div className="flex items-baseline gap-2">
                         <span className="text-3xl font-extrabold tracking-tight text-black">{stats?.totalResidents ?? 0}</span>
                         <span className="text-[9px] text-[#FF4F00] font-bold uppercase tracking-wider">[ Census ]</span>
                      </div>
                    </div>
                    <span className="text-[9px] text-gray-500 block font-bold uppercase tracking-widest border-t border-black pt-2 mt-4">Global Network</span>
                 </div>

                 <div className="bg-white border border-black p-5 flex flex-col justify-between min-h-[120px]">
                    <div>
                      <span className="text-[10px] font-bold text-black block mb-1.5 uppercase tracking-wider">Aggregated Billing</span>
                      <div className="flex items-baseline gap-2">
                         <span className="text-2xl font-extrabold tracking-tight text-black">
                            ₦{(stats?.totalBilled ?? 0).toLocaleString()}
                         </span>
                      </div>
                    </div>
                    <span className="text-[9px] text-gray-500 block font-bold uppercase tracking-widest border-t border-black pt-2 mt-4">Consolidated ledger</span>
                 </div>

                 <div className="bg-white border border-black p-5 flex flex-col justify-between min-h-[120px]">
                    <div>
                      <span className="text-[10px] font-bold text-[#FF4F00] block mb-1.5 uppercase tracking-wider">Pending Collection</span>
                      <div className="flex items-baseline gap-2">
                         <span className="text-2xl font-extrabold tracking-tight text-[#FF4F00]">
                            ₦{((stats?.totalPending ?? 0) + (stats?.totalOverdue ?? 0)).toLocaleString()}
                         </span>
                      </div>
                    </div>
                    <span className="text-[9px] text-gray-500 block font-bold uppercase tracking-widest border-t border-black pt-2 mt-4">Outstanding Accounts</span>
                 </div>
              </section>

              {/* Brutalist Charts */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono">
                 <div className="bg-white border border-black p-6">
                    <div className="flex justify-between items-baseline mb-6 border-b border-black pb-4">
                       <div>
                          <span className="text-[10px] font-bold text-[#FF4F00] uppercase tracking-widest block">[ TELEMETRY ]</span>
                          <h3 className="text-lg font-bold text-black mt-1 uppercase">Rent &amp; Charges</h3>
                       </div>
                       <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Billed</span>
                    </div>

                    <div className="h-44 w-full relative mt-6 select-none">
                       <svg className="w-full h-full" viewBox="0 0 500 150" fill="none">
                          <line x1="0" y1="120" x2="500" y2="120" stroke="black" strokeWidth="1" strokeDasharray="2 2" opacity="0.2" />
                          <line x1="0" y1="80" x2="500" y2="80" stroke="black" strokeWidth="1" strokeDasharray="2 2" opacity="0.2" />
                          <line x1="0" y1="40" x2="500" y2="40" stroke="black" strokeWidth="1" strokeDasharray="2 2" opacity="0.2" />
                          <path
                             d={generateBilledPath()}
                             stroke="black"
                             strokeWidth="2"
                             strokeLinecap="square"
                             strokeLinejoin="miter"
                          />
                          {stats?.monthlyStats?.map((s, idx) => (
                            <rect key={idx} x={(10 + idx * 40) - 4} y={(130 - (s.billed / Math.max(...stats.monthlyStats.map(m => m.billed), 1000)) * 100) - 4} width="8" height="8" fill="white" stroke="black" strokeWidth="2" />
                          ))}
                       </svg>
                       <div className="flex justify-between text-[9px] font-bold text-gray-500 uppercase tracking-widest mt-2 px-1">
                          {stats?.monthlyStats?.map((s, idx) => (
                            <span key={idx} className={idx === new Date().getMonth() ? "text-black font-extrabold border-b border-[#FF4F00]" : ""}>{s.month}</span>
                          ))}
                       </div>
                    </div>
                 </div>

                 <div className="bg-white border border-black p-6">
                    <div className="flex justify-between items-baseline mb-6 border-b border-black pb-4">
                       <div>
                          <span className="text-[10px] font-bold text-[#FF4F00] uppercase tracking-widest block">[ STATUS ]</span>
                          <h3 className="text-lg font-bold text-black mt-1 uppercase">Received</h3>
                       </div>
                       <span className="bg-black text-[#FF4F00] text-[9px] font-bold px-2 py-1">
                          {stats?.totalBilled ? `${Math.round(((stats.totalPaid ?? 0) / stats.totalBilled) * 100)}% COLLECTED` : "0% COLLECTED"}
                       </span>
                    </div>

                    <div className="h-44 w-full relative mt-6 select-none">
                       <svg className="w-full h-full" viewBox="0 0 500 150" fill="none">
                          <line x1="0" y1="120" x2="500" y2="120" stroke="black" strokeWidth="1" strokeDasharray="2 2" opacity="0.2" />
                          <line x1="0" y1="80" x2="500" y2="80" stroke="black" strokeWidth="1" strokeDasharray="2 2" opacity="0.2" />
                          <line x1="0" y1="40" x2="500" y2="40" stroke="black" strokeWidth="1" strokeDasharray="2 2" opacity="0.2" />
                          <path
                             d={generatePaidPath()}
                             stroke="#FF4F00"
                             strokeWidth="2"
                             strokeLinecap="square"
                             strokeLinejoin="miter"
                          />
                          {stats?.monthlyStats?.map((s, idx) => (
                            <rect key={idx} x={(10 + idx * 40) - 4} y={(130 - (s.paid / Math.max(...stats.monthlyStats.map(m => m.paid), 1000)) * 100) - 4} width="8" height="8" fill="white" stroke="#FF4F00" strokeWidth="2" />
                          ))}
                       </svg>
                       <div className="flex justify-between text-[9px] font-bold text-gray-500 uppercase tracking-widest mt-2 px-1">
                          {stats?.monthlyStats?.map((s, idx) => (
                            <span key={idx} className={idx === new Date().getMonth() ? "text-black font-extrabold border-b border-[#FF4F00]" : ""}>{s.month}</span>
                          ))}
                       </div>
                    </div>
                 </div>
              </section>

              {/* Asymmetric Clean Grid Ledger Tables */}
              <section className="bg-white border border-black p-6 font-mono">
                <div className="flex items-center gap-6 border-b border-black mb-6">
                  <button
                    onClick={() => setActiveTab("estates")}
                    className={`pb-3 font-bold text-xs uppercase tracking-widest border-b-2 transition-colors ${
                      activeTab === "estates" ? "border-black text-black" : "border-transparent text-gray-400 hover:text-black"
                    }`}
                  >
                    Estates Registry ({estates.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("invoices")}
                    className={`pb-3 font-bold text-xs uppercase tracking-widest border-b-2 transition-colors ${
                      activeTab === "invoices" ? "border-black text-black" : "border-transparent text-gray-400 hover:text-black"
                    }`}
                  >
                    Consolidated Ledger ({stats?.recentInvoices.length ?? 0})
                  </button>
                  <button
                    onClick={() => setActiveTab("visitors")}
                    className={`pb-3 font-bold text-xs uppercase tracking-widest border-b-2 transition-colors ${
                      activeTab === "visitors" ? "border-black text-black" : "border-transparent text-gray-400 hover:text-black"
                    }`}
                  >
                    Gate Access Records ({stats?.recentVisitors.length ?? 0})
                  </button>
                </div>

                <div className="overflow-x-auto">
                   {activeTab === "estates" && (
                     <table className="w-full text-left border-collapse">
                        <thead>
                           <tr className="border-b border-black text-gray-500 text-[10px] uppercase font-bold tracking-widest">
                              <th className="pb-3 border-r border-black/10 pr-4">Estate Node Name</th>
                              <th className="pb-3 border-r border-black/10 px-4">Physical Bounds</th>
                              <th className="pb-3 text-center border-r border-black/10 px-4">Active Operators</th>
                              <th className="pb-3 text-right pl-4">Occupant Census</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-black/10 text-xs text-black">
                           {filteredEstates.length === 0 ? (
                              <tr>
                                 <td colSpan={4} className="py-10 text-center text-gray-400 font-bold uppercase tracking-widest">[ NO RECORDS MATCHING QUERY ]</td>
                              </tr>
                           ) : (
                              filteredEstates.map(est => (
                                 <tr key={est.id} className="hover:bg-gray-50 transition-all group">
                                    <td className="py-4 font-bold uppercase border-r border-black/10 pr-4 group-hover:text-[#FF4F00]">{est.name}</td>
                                    <td className="py-4 text-gray-600 border-r border-black/10 px-4 uppercase">{est.address || "NO ADDRESS LISTED"}</td>
                                    <td className="py-4 text-center border-r border-black/10 px-4">
                                       <span className="inline-block bg-white border border-black text-black px-2 py-1 text-[10px] font-bold uppercase">
                                          {est._count.managers} OPERATORS
                                       </span>
                                    </td>
                                    <td className="py-4 text-right pl-4">
                                       <span className="inline-block bg-white border border-black text-black px-2 py-1 text-[10px] font-bold uppercase">
                                          {est._count.residents} RESIDENTS
                                       </span>
                                    </td>
                                 </tr>
                              ))
                           )}
                        </tbody>
                     </table>
                   )}

                   {activeTab === "invoices" && (
                     <table className="w-full text-left border-collapse">
                        <thead>
                           <tr className="border-b border-black text-gray-500 text-[10px] uppercase font-bold tracking-widest">
                              <th className="pb-3 border-r border-black/10 pr-4">Tenant Name</th>
                              <th className="pb-3 border-r border-black/10 px-4">Unit Code</th>
                              <th className="pb-3 border-r border-black/10 px-4">Bill Description</th>
                              <th className="pb-3 border-r border-black/10 px-4">Type</th>
                              <th className="pb-3 text-center border-r border-black/10 px-4">Receipt Status</th>
                              <th className="pb-3 text-right pl-4">Ledger Amount</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-black/10 text-xs text-black">
                           {filteredInvoices.length === 0 ? (
                              <tr>
                                 <td colSpan={6} className="py-10 text-center text-gray-400 font-bold uppercase tracking-widest">[ NO TRANSACTION INVOICES ]</td>
                              </tr>
                           ) : (
                              filteredInvoices.map((inv: any) => (
                                 <tr key={inv.id} className="hover:bg-gray-50 transition-all group">
                                    <td className="py-4 font-bold uppercase border-r border-black/10 pr-4 group-hover:text-[#FF4F00]">
                                      {inv.resident?.firstName} {inv.resident?.lastName}
                                    </td>
                                    <td className="py-4 text-gray-600 border-r border-black/10 px-4 uppercase">{inv.resident?.unitNumber}</td>
                                    <td className="py-4 text-gray-600 border-r border-black/10 px-4 uppercase">{inv.description}</td>
                                    <td className="py-4 border-r border-black/10 px-4">
                                      <span className="px-2 py-1 border border-black bg-white text-black text-[9px] font-bold uppercase">
                                        {inv.category}
                                      </span>
                                    </td>
                                    <td className="py-4 text-center border-r border-black/10 px-4">
                                       <span className={`px-2 py-1 text-[9px] font-bold border uppercase ${
                                         inv.status === "PAID" ? "bg-[#FF4F00] text-white border-[#FF4F00]" :
                                         inv.status === "PENDING" ? "bg-black text-white border-black" :
                                         "bg-white text-red-600 border-red-600"
                                       }`}>
                                          {inv.status}
                                       </span>
                                    </td>
                                    <td className="py-4 text-right font-bold text-black pl-4">
                                       ₦{inv.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                 </tr>
                              ))
                           )}
                        </tbody>
                     </table>
                   )}

                   {activeTab === "visitors" && (
                     <table className="w-full text-left border-collapse">
                        <thead>
                           <tr className="border-b border-black text-gray-500 text-[10px] uppercase font-bold tracking-widest">
                              <th className="pb-3 border-r border-black/10 pr-4">Visitor Name</th>
                              <th className="pb-3 border-r border-black/10 px-4">Host Node</th>
                              <th className="pb-3 border-r border-black/10 px-4">Security Access Token</th>
                              <th className="pb-3 border-r border-black/10 px-4">Authorized Date</th>
                              <th className="pb-3 text-center pl-4">Check-in status</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-black/10 text-xs text-black">
                           {filteredVisitors.length === 0 ? (
                              <tr>
                                 <td colSpan={5} className="py-10 text-center text-gray-400 font-bold uppercase tracking-widest">[ NO VISITOR CLEARANCES ]</td>
                              </tr>
                           ) : (
                              filteredVisitors.map((vis: any) => (
                                 <tr key={vis.id} className="hover:bg-gray-50 transition-all group">
                                    <td className="py-4 font-bold uppercase border-r border-black/10 pr-4 group-hover:text-[#FF4F00]">{vis.name}</td>
                                    <td className="py-4 text-gray-600 border-r border-black/10 px-4 uppercase">
                                      {vis.resident?.firstName} {vis.resident?.lastName} ({vis.resident?.unitNumber})
                                    </td>
                                    <td className="py-4 text-black font-bold border-r border-black/10 px-4">{vis.qrCode}</td>
                                    <td className="py-4 text-gray-600 border-r border-black/10 px-4 uppercase">{new Date(vis.visitDate).toLocaleDateString()}</td>
                                    <td className="py-4 text-center pl-4">
                                       <span className={`px-2 py-1 text-[9px] font-bold border uppercase ${
                                         vis.checkedInAt && !vis.checkedOutAt ? "bg-[#FF4F00] text-white border-[#FF4F00]" :
                                         vis.checkedOutAt ? "bg-white text-gray-600 border-gray-600" :
                                         "bg-black text-white border-black"
                                       }`}>
                                          {vis.checkedInAt && !vis.checkedOutAt ? "IN NEIGHBORHOOD" :
                                           vis.checkedOutAt ? "CLEARED OUT" : "AUTHORIZED ARRIVAL"}
                                       </span>
                                    </td>
                                 </tr>
                              ))
                           )}
                        </tbody>
                     </table>
                   )}
                </div>
              </section>
           </div>
         </div>

         {/* Brutalist Footer */}
         <footer className="mt-16 pt-6 border-t border-black flex flex-col md:flex-row justify-between items-center text-[10px] font-bold text-gray-500 tracking-widest uppercase gap-4 font-mono">
           <span>[ ESM PRO SYSTEMS INC. ]</span>
           <span>[ SECURE AGGREGATION GATEWAY ]</span>
         </footer>
      </main>
    </div>
  )
}
