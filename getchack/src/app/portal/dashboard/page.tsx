"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

interface DashboardData {
  totalResidents: number
  totalInvoices: number
  totalRevenue: number
  pendingInvoices: number
  recentInvoices: any[]
}

export default function PortalDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchUser()
    fetchDashboard()
  }, [])

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me")
      const d = await res.json()
      if (d.user) setUser(d.user)
    } catch (e) {
      console.error(e)
    }
  }

  const fetchDashboard = async () => {
    try {
      const res = await fetch("/api/portal/dashboard")
      const d = await res.json()
      setData(d)
    } catch (e) {
      console.error("Failed to fetch dashboard", e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-white font-mono text-black selection:bg-[#FF4F00] selection:text-white">
      
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-black flex flex-col justify-between shrink-0 h-screen sticky top-0">
        <div>
          <div className="p-6 border-b border-black">
            <h1 className="text-2xl font-black tracking-tighter uppercase">ESM</h1>
            <p className="text-[10px] uppercase font-bold text-[#FF4F00] tracking-widest mt-1">ESTATE MANAGER</p>
          </div>
          <nav className="flex flex-col">
            <button className="w-full flex items-center justify-between px-6 py-4 bg-black text-white font-bold text-xs border-b border-black transition-colors hover:text-[#FF4F00] uppercase tracking-widest">
              <span>Dashboard</span>
            </button>
            <button onClick={() => router.push("/portal/residents")} className="w-full flex items-center justify-between px-6 py-4 text-black hover:text-white font-bold text-xs hover:bg-black border-b border-black transition-colors uppercase tracking-widest">
              <span>Residents</span>
            </button>
            <button onClick={() => router.push("/portal/payments")} className="w-full flex items-center justify-between px-6 py-4 text-black hover:text-white font-bold text-xs hover:bg-black border-b border-black transition-colors uppercase tracking-widest">
              <span>Payments</span>
            </button>
            <button onClick={() => router.push("/portal/guards")} className="w-full flex items-center justify-between px-6 py-4 text-black hover:text-white font-bold text-xs hover:bg-black border-b border-black transition-colors uppercase tracking-widest">
              <span>Guards</span>
            </button>
            <button onClick={() => router.push("/portal/announcements")} className="w-full flex items-center justify-between px-6 py-4 text-black hover:text-white font-bold text-xs hover:bg-black border-b border-black transition-colors uppercase tracking-widest">
              <span>Announcements</span>
            </button>
          </nav>
        </div>
        <div className="border-t border-black">
          <button onClick={() => signOut()} className="w-full px-6 py-4 text-left font-bold text-xs hover:bg-[#FF4F00] hover:text-white transition-colors uppercase tracking-widest">
            [ EXIT TERMINAL ]
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-h-screen overflow-y-auto">
        <header className="border-b border-black p-6 flex justify-between items-center bg-white sticky top-0 z-20">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tighter">COMMAND CENTER</h2>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">
              {user ? `OPERATOR: ${user.firstName} ${user.lastName}` : "LOADING OPERATOR..."}
            </p>
          </div>
        </header>

        <div className="p-6">
          {loading ? (
            <div className="p-8 text-center text-xs font-bold tracking-widest uppercase border border-black shadow-[4px_4px_0px_#000]">
              ESTABLISHING LINK...
            </div>
          ) : (
            <div className="space-y-8">
              {/* STATS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="border border-black bg-white shadow-[4px_4px_0px_#000] p-6">
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Total Tenants</p>
                  <p className="text-4xl font-black">{data?.totalResidents || 0}</p>
                </div>
                <div className="border border-black bg-[#FF4F00] text-white shadow-[4px_4px_0px_#000] p-6">
                  <p className="text-[10px] font-bold text-white/80 uppercase tracking-widest mb-2">Revenue Realized</p>
                  <p className="text-4xl font-black tracking-tighter">₦{(data?.totalRevenue || 0).toLocaleString()}</p>
                </div>
                <div className="border border-black bg-white shadow-[4px_4px_0px_#000] p-6">
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Total Invoices</p>
                  <p className="text-4xl font-black">{data?.totalInvoices || 0}</p>
                </div>
                <div className="border border-black bg-black text-white shadow-[4px_4px_0px_#FF4F00] p-6">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Pending Collections</p>
                  <p className="text-4xl font-black text-[#FF4F00]">{data?.pendingInvoices || 0}</p>
                </div>
              </div>

              {/* RECENT ACTIVITY */}
              <div>
                <h3 className="text-xl font-black uppercase tracking-tighter mb-4 border-b-4 border-black inline-block pb-1">RECENT TRANSACTIONS</h3>
                <div className="border border-black bg-white shadow-[4px_4px_0px_#000]">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-black bg-gray-50 text-xs uppercase tracking-widest">
                        <th className="p-4 font-black border-r border-black">Tenant</th>
                        <th className="p-4 font-black border-r border-black">Description</th>
                        <th className="p-4 font-black border-r border-black">Amount</th>
                        <th className="p-4 font-black">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!data?.recentInvoices || data.recentInvoices.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-8 text-center text-xs font-bold tracking-widest uppercase">
                            NO RECENT ACTIVITY
                          </td>
                        </tr>
                      ) : (
                        data.recentInvoices.map((inv: any, i: number) => (
                          <tr key={inv.id} className={`border-b border-black hover:bg-gray-100 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                            <td className="p-4 font-bold border-r border-black uppercase">{inv.resident?.firstName} {inv.resident?.lastName}</td>
                            <td className="p-4 border-r border-black">{inv.description}</td>
                            <td className="p-4 font-bold border-r border-black">₦{inv.amount.toLocaleString()}</td>
                            <td className="p-4">
                              <span className={`px-2 py-1 text-[10px] font-black uppercase tracking-widest border ${
                                inv.status === 'PAID' 
                                  ? 'bg-[#166534] text-white border-[#166534]' 
                                  : 'bg-black text-[#FF4F00] border-black'
                              }`}>
                                {inv.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}
        </div>
      </main>
    </div>
  )
}
