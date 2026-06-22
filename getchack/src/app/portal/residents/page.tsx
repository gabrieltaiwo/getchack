"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

interface Resident {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string
  unitNumber: string
}

export default function ResidentsPage() {
  const [residents, setResidents] = useState<Resident[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [importing, setImporting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", phone: "", unitNumber: "" })
  const [error, setError] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()

  useEffect(() => {
    fetchResidents()
  }, [])

  const fetchResidents = async () => {
    try {
      const res = await fetch("/api/portal/residents")
      const data = await res.json()
      if (Array.isArray(data)) {
        setResidents(data)
      }
    } catch (err) {
      console.error("Failed to fetch:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setImporting(true)
    setError("")

    try {
      const text = await file.text()
      const res = await fetch("/api/portal/residents/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csvData: text }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to import residents")

      alert(`Successfully imported ${data.imported} new residents!`)
      fetchResidents()
    } catch (err: any) {
      alert(`Error: ${err.message}`)
    } finally {
      setImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAdding(true)
    setError("")

    try {
      const res = await fetch("/api/portal/residents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to add resident")

      setFormData({ firstName: "", lastName: "", email: "", phone: "", unitNumber: "" })
      setIsDrawerOpen(false)
      fetchResidents()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setAdding(false)
    }
  }

  const filteredResidents = residents.filter(r => 
    `${r.firstName} ${r.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (r.email && r.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
    r.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.unitNumber.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen flex bg-white font-mono text-black selection:bg-[#FF4F00] selection:text-white">
      
      {/* DRAWER OVERLAY */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-end">
          <div className="w-full max-w-md bg-white border-l border-black h-full overflow-y-auto flex flex-col">
            <div className="border-b border-black p-6 flex justify-between items-center bg-[#FF4F00] text-white">
              <h2 className="text-xl font-black uppercase tracking-tighter">ADD RESIDENT</h2>
              <button onClick={() => setIsDrawerOpen(false)} className="font-black hover:text-black">X</button>
            </div>
            <div className="p-6 flex-1">
              {error && (
                <div className="p-4 bg-black text-white text-xs font-bold uppercase tracking-widest mb-6">
                  ERROR: {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2">First Name</label>
                  <input
                    type="text"
                    required
                    className="w-full border border-black p-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2">Last Name</label>
                  <input
                    type="text"
                    required
                    className="w-full border border-black p-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2">Email</label>
                  <input
                    type="email"
                    className="w-full border border-black p-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2">Phone</label>
                  <input
                    type="tel"
                    required
                    className="w-full border border-black p-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2">Unit Number</label>
                  <input
                    type="text"
                    required
                    className="w-full border border-black p-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                    value={formData.unitNumber}
                    onChange={(e) => setFormData({...formData, unitNumber: e.target.value})}
                  />
                </div>
                <button
                  type="submit"
                  disabled={adding}
                  className="w-full bg-black text-white font-bold text-xs uppercase tracking-widest p-4 hover:bg-[#FF4F00] transition-colors disabled:opacity-50 border border-black shadow-[2px_2px_0px_#000]"
                >
                  {adding ? "PROCESSING..." : "REGISTER RESIDENT"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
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
            <button className="w-full flex items-center justify-between px-6 py-4 bg-black text-white font-bold text-xs border-b border-black transition-colors hover:text-[#FF4F00] uppercase tracking-widest">
              <span>Residents</span>
            </button>
            <button onClick={() => router.push("/portal/payments")} className="w-full flex items-center justify-between px-6 py-4 text-black hover:text-white font-bold text-xs hover:bg-black border-b border-black transition-colors uppercase tracking-widest">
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
            <h2 className="text-3xl font-black uppercase tracking-tighter">RESIDENTS LEDGER</h2>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">Tenant & Property Registration</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="px-6 py-3 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-colors border border-black disabled:opacity-50"
            >
              {importing ? "..." : "[ BULK IMPORT CSV ]"}
            </button>
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
            />
            <button 
              onClick={() => setIsDrawerOpen(true)}
              className="px-6 py-3 bg-[#FF4F00] text-white text-xs font-bold uppercase tracking-widest hover:bg-black transition-colors border border-black shadow-[2px_2px_0px_#000000]"
            >
              [ + ADD RESIDENT ]
            </button>
          </div>
        </header>

        <div className="p-6">
          <div className="mb-6 flex gap-4">
            <input
              type="text"
              placeholder="SEARCH BY NAME, UNIT, PHONE..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 border border-black p-3 text-sm focus:outline-none focus:ring-1 focus:ring-black uppercase font-bold"
            />
          </div>

          <div className="border border-black bg-white shadow-[4px_4px_0px_#000000]">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-black bg-gray-50 text-xs uppercase tracking-widest">
                  <th className="p-4 font-black border-r border-black">Unit</th>
                  <th className="p-4 font-black border-r border-black">Name</th>
                  <th className="p-4 font-black border-r border-black">Phone</th>
                  <th className="p-4 font-black">Email</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-xs font-bold tracking-widest uppercase">
                      LOADING RECORDS...
                    </td>
                  </tr>
                ) : filteredResidents.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-xs font-bold tracking-widest uppercase border-b border-black">
                      NO RECORDS FOUND
                    </td>
                  </tr>
                ) : (
                  filteredResidents.map((r, i) => (
                    <tr key={r.id} className={`border-b border-black hover:bg-gray-100 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                      <td className="p-4 font-bold border-r border-black">{r.unitNumber}</td>
                      <td className="p-4 font-bold border-r border-black uppercase">{r.firstName} {r.lastName}</td>
                      <td className="p-4 text-gray-600 border-r border-black">{r.phone}</td>
                      <td className="p-4 text-gray-600">{r.email || "N/A"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
