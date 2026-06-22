"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

interface Invoice {
  id: string
  amount: number
  description: string
  category: string
  dueDate: string
  status: string
  resident: {
    firstName: string
    lastName: string
    unitNumber: string
  }
}

export default function PaymentsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [formData, setFormData] = useState({ residentId: "", amount: "", description: "", category: "SERVICE_CHARGE", dueDate: "" })
  const [residents, setResidents] = useState<any[]>([])
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    fetchInvoices()
    fetchResidents()
  }, [])

  const fetchInvoices = async () => {
    try {
      const res = await fetch("/api/portal/invoices")
      const data = await res.json()
      if (Array.isArray(data)) {
        setInvoices(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchResidents = async () => {
    try {
      const res = await fetch("/api/portal/residents")
      const data = await res.json()
      if (Array.isArray(data)) {
        setResidents(data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    setError("")

    try {
      const res = await fetch("/api/portal/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to create invoice")

      setFormData({ residentId: "", amount: "", description: "", category: "SERVICE_CHARGE", dueDate: "" })
      setIsDrawerOpen(false)
      fetchInvoices()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-white font-mono text-black selection:bg-[#FF4F00] selection:text-white">
      {/* SIDEBAR: BRUTALIST */}
      <aside className="w-64 border-r border-black flex flex-col justify-between shrink-0 h-screen sticky top-0">
        <div>
          <div className="p-6 border-b border-black">
            <h1 className="text-2xl font-black tracking-tighter uppercase">ESM</h1>
            <p className="text-[10px] uppercase font-bold text-[#FF4F00] tracking-widest mt-1">ESTATE MANAGER</p>
          </div>
          <nav className="flex flex-col">
            <button onClick={() => router.push("/portal/dashboard")} className="w-full flex items-center justify-between px-6 py-4 text-black hover:text-white font-bold text-xs hover:bg-black border-b border-black transition-colors uppercase tracking-widest">
              <span>Dashboard</span>
            </button>
            <button onClick={() => router.push("/portal/residents")} className="w-full flex items-center justify-between px-6 py-4 text-black hover:text-white font-bold text-xs hover:bg-black border-b border-black transition-colors uppercase tracking-widest">
              <span>Residents</span>
            </button>
            <button className="w-full flex items-center justify-between px-6 py-4 bg-black text-white font-bold text-xs border-b border-black transition-colors hover:text-[#FF4F00] uppercase tracking-widest">
              <span>Payments</span>
            </button>
            <button onClick={() => router.push("/portal/guards")} className="w-full flex items-center justify-between px-6 py-4 text-black hover:text-white font-bold text-xs hover:bg-black border-b border-black transition-colors uppercase tracking-widest">
              <span>Guards</span>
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
            <h2 className="text-3xl font-black uppercase tracking-tighter">FINANCIAL LEDGER</h2>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">Invoice tracking & payment resolution</p>
          </div>
          <button 
            onClick={() => setIsDrawerOpen(true)}
            className="px-6 py-3 bg-[#FF4F00] text-white text-xs font-bold uppercase tracking-widest hover:bg-black transition-colors border border-black shadow-[2px_2px_0px_#000000]"
          >
            [ ISSUE INVOICE ]
          </button>
        </header>

        <div className="p-6">
          <div className="border border-black bg-white shadow-[4px_4px_0px_#000000]">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-black bg-gray-50 text-xs uppercase tracking-widest">
                  <th className="p-4 font-black border-r border-black">Resident</th>
                  <th className="p-4 font-black border-r border-black">Unit</th>
                  <th className="p-4 font-black border-r border-black">Description</th>
                  <th className="p-4 font-black border-r border-black">Amount (₦)</th>
                  <th className="p-4 font-black border-r border-black">Due Date</th>
                  <th className="p-4 font-black">Status</th>
                </tr>
              </thead>
              <tbody className="text-xs font-bold">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center uppercase tracking-widest animate-pulse">Syncing ledger...</td>
                  </tr>
                ) : invoices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center uppercase tracking-widest text-gray-500">[ NO ACTIVE INVOICES FOUND ]</td>
                  </tr>
                ) : (
                  invoices.map((inv) => (
                    <tr key={inv.id} className="border-b border-black hover:bg-gray-50 transition-colors last:border-b-0">
                      <td className="p-4 border-r border-black">{inv.resident.firstName} {inv.resident.lastName}</td>
                      <td className="p-4 border-r border-black">{inv.resident.unitNumber}</td>
                      <td className="p-4 border-r border-black truncate max-w-[200px]">{inv.description}</td>
                      <td className="p-4 border-r border-black">{inv.amount.toLocaleString()}</td>
                      <td className="p-4 border-r border-black">{new Date(inv.dueDate).toLocaleDateString()}</td>
                      <td className="p-4">
                        {inv.status === "PAID" ? (
                          <span className="bg-black text-white px-2 py-1 text-[10px] tracking-widest">[ PAID ]</span>
                        ) : (
                          <span className="bg-[#FF4F00] text-white px-2 py-1 text-[10px] tracking-widest">[ PENDING ]</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* DRAWER */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border-l border-black h-full flex flex-col shadow-[-8px_0_0_#FF4F00]">
            <div className="p-6 border-b border-black flex justify-between items-center bg-black text-white">
              <h2 className="text-xl font-black uppercase tracking-widest">Issue Invoice</h2>
              <button onClick={() => setIsDrawerOpen(false)} className="text-[#FF4F00] hover:text-white font-bold text-xl">[X]</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 flex-1 overflow-y-auto space-y-6">
              {error && (
                <div className="p-4 border border-black bg-red-50 text-red-600 text-xs font-bold uppercase tracking-widest">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest">Select Resident</label>
                <select 
                  required
                  className="w-full border border-black p-3 text-xs font-bold uppercase focus:outline-none focus:ring-2 focus:ring-[#FF4F00] bg-white rounded-none appearance-none"
                  value={formData.residentId}
                  onChange={(e) => setFormData({...formData, residentId: e.target.value})}
                >
                  <option value="" disabled>-- CHOOSE TENANT --</option>
                  {residents.map((r) => (
                    <option key={r.id} value={r.id}>{r.firstName} {r.lastName} - {r.unitNumber}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest">Category</label>
                <select 
                  required
                  className="w-full border border-black p-3 text-xs font-bold uppercase focus:outline-none focus:ring-2 focus:ring-[#FF4F00] bg-white rounded-none appearance-none"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  <option value="SERVICE_CHARGE">Service Charge</option>
                  <option value="ELECTRICITY">Electricity / Power</option>
                  <option value="WATER">Water Bill</option>
                  <option value="SECURITY">Security Levy</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest">Description</label>
                <input 
                  required
                  type="text"
                  placeholder="e.g. June 2026 Service Due"
                  className="w-full border border-black p-3 text-xs font-bold uppercase focus:outline-none focus:ring-2 focus:ring-[#FF4F00] bg-white rounded-none placeholder-gray-300"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest">Amount (NGN)</label>
                <input 
                  required
                  type="number"
                  min="1"
                  placeholder="50000"
                  className="w-full border border-black p-3 text-xs font-bold uppercase focus:outline-none focus:ring-2 focus:ring-[#FF4F00] bg-white rounded-none placeholder-gray-300"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest">Due Date</label>
                <input 
                  required
                  type="date"
                  className="w-full border border-black p-3 text-xs font-bold uppercase focus:outline-none focus:ring-2 focus:ring-[#FF4F00] bg-white rounded-none"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full px-6 py-4 bg-[#FF4F00] text-white text-xs font-bold uppercase tracking-widest hover:bg-black transition-colors border border-black shadow-[4px_4px_0px_#000000] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creating ? "INITIALIZING..." : "[ DISPATCH INVOICE ]"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
