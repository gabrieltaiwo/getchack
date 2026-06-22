"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

interface Guard {
  id: string
  name: string
  securityId: string
  gateCode: string
  status: string
  createdAt: string
}

export default function GuardsPage() {
  const [guards, setGuards] = useState<Guard[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newGuardName, setNewGuardName] = useState("")
  const [newGuardResult, setNewGuardResult] = useState<Guard | null>(null)
  const [error, setError] = useState("")
  const [user, setUser] = useState<any>(null)
  
  const router = useRouter()

  const fetchGuards = async () => {
    try {
      const res = await fetch("/api/portal/guards")
      const data = await res.json()
      if (res.ok) {
        setGuards(data)
      } else {
        console.error("Failed to fetch guards:", data.error)
      }
    } catch (error) {
      console.error("Error fetching guards:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me")
      const d = await res.json()
      if (d.user) setUser(d.user)
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    fetchUser()
    fetchGuards()
  }, [])

  const handleCreateGuard = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      const res = await fetch("/api/portal/guards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newGuardName }),
      })

      const data = await res.json()
      if (res.ok) {
        setGuards([data, ...guards])
        setNewGuardResult(data)
        setNewGuardName("")
      } else {
        setError(data.error || "Failed to create guard")
      }
    } catch (error) {
      setError("An unexpected error occurred")
    }
  }

  const handleDeleteGuard = async (id: string) => {
    if (!confirm("Are you sure you want to revoke and delete this guard's access?")) return

    try {
      const res = await fetch(`/api/portal/guards/${id}`, {
        method: "DELETE",
      })

      if (res.ok) {
        setGuards(guards.filter((g) => g.id !== id))
      } else {
        alert("Failed to delete guard")
      }
    } catch (error) {
      alert("Error deleting guard")
    }
  }

  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-[#FF4F00] selection:text-white flex">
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
            <button onClick={() => router.push("/portal/residents")} className="w-full flex items-center justify-between px-6 py-4 text-black hover:text-white font-bold text-xs hover:bg-black border-b border-black transition-colors uppercase tracking-widest">
              <span>Residents</span>
            </button>
            <button onClick={() => router.push("/portal/payments")} className="w-full flex items-center justify-between px-6 py-4 text-black hover:text-white font-bold text-xs hover:bg-black border-b border-black transition-colors uppercase tracking-widest">
              <span>Payments</span>
            </button>
            <button className="w-full flex items-center justify-between px-6 py-4 bg-black text-white font-bold text-xs border-b border-black transition-colors hover:text-[#FF4F00] uppercase tracking-widest">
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
            <h2 className="text-3xl font-black uppercase tracking-tighter">SECURITY CONTROLS</h2>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">Personnel & Access Management</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => {
                setNewGuardResult(null)
                setIsModalOpen(true)
              }}
              className="bg-[#FF4F00] text-white px-6 py-3 font-mono text-sm uppercase font-bold hover:bg-black transition-colors shadow-[4px_4px_0px_#000] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0px_#000] active:translate-y-[4px] active:translate-x-[4px] active:shadow-none"
            >
              + Register Guard
            </button>
          </div>
        </header>

        <div className="p-6">
          <div className="space-y-6 animate-fade-in">
            {isLoading ? (
              <div className="p-8 text-center text-xs font-bold tracking-widest uppercase border border-black shadow-[4px_4px_0px_#000]">
                [FETCHING_SECURITY_DATA...]
              </div>
            ) : (
              <div className="border-t border-l border-r border-black">
                <table className="w-full text-left border-collapse font-mono text-sm">
                  <thead>
                    <tr className="bg-black text-white uppercase">
                      <th className="p-4 border-b border-black font-semibold tracking-wider">Name</th>
                      <th className="p-4 border-b border-black font-semibold tracking-wider">Security ID</th>
                      <th className="p-4 border-b border-black font-semibold tracking-wider">Gate Code</th>
                      <th className="p-4 border-b border-black font-semibold tracking-wider">Status</th>
                      <th className="p-4 border-b border-black font-semibold tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guards.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-gray-500 border-b border-black font-bold uppercase tracking-widest">
                          [NO_SECURITY_GUARDS_FOUND]
                        </td>
                      </tr>
                    ) : (
                      guards.map((guard) => (
                        <tr key={guard.id} className="hover:bg-gray-50 transition-colors">
                          <td className="p-4 border-b border-black font-bold uppercase">{guard.name}</td>
                          <td className="p-4 border-b border-black">{guard.securityId}</td>
                          <td className="p-4 border-b border-black">{guard.gateCode}</td>
                          <td className="p-4 border-b border-black">
                            <span className={`px-2 py-1 text-xs border ${
                              guard.status === "ACTIVE" 
                                ? "border-[#2EED59] text-[#2EED59] bg-[#2EED59]/10" 
                                : "border-red-500 text-red-500 bg-red-500/10"
                            }`}>
                              {guard.status}
                            </span>
                          </td>
                          <td className="p-4 border-b border-black text-right">
                            <button
                              onClick={() => handleDeleteGuard(guard.id)}
                              className="text-red-500 hover:text-red-700 font-bold uppercase text-xs tracking-wider"
                            >
                              [REVOKE]
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in p-4 backdrop-blur-sm">
          <div className="bg-white p-8 max-w-md w-full border-4 border-black relative shadow-[8px_8px_0px_#FF4F00]">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-black hover:text-[#FF4F00] font-mono text-xl"
            >
              [X]
            </button>
            <h2 className="text-2xl font-black uppercase tracking-tight mb-6">
              {newGuardResult ? "Credentials Issued" : "Register Guard"}
            </h2>

            {newGuardResult ? (
              <div className="space-y-4">
                <div className="bg-gray-100 p-4 border border-black font-mono text-sm space-y-2">
                  <p className="text-[#2EED59] font-bold mb-2">SUCCESS: GUARD REGISTERED</p>
                  <p><span className="text-gray-500">NAME:</span> {newGuardResult.name}</p>
                  <p><span className="text-gray-500">SECURITY ID:</span> <span className="font-bold text-black">{newGuardResult.securityId}</span></p>
                  <p><span className="text-gray-500">GATE CODE:</span> <span className="font-bold text-[#FF4F00]">{newGuardResult.gateCode}</span></p>
                </div>
                <div className="bg-yellow-50 p-3 border border-yellow-400 text-yellow-800 text-xs font-mono">
                  WARNING: Write down these credentials now. The Gate Code cannot be retrieved later.
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-full bg-black text-white px-6 py-3 font-mono text-sm uppercase font-bold hover:bg-[#FF4F00] transition-colors mt-4"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateGuard} className="space-y-4">
                {error && (
                  <div className="bg-red-50 text-red-600 p-3 text-sm font-mono border border-red-200">
                    {error}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-mono font-bold uppercase mb-2">Guard Name</label>
                  <input
                    type="text"
                    value={newGuardName}
                    onChange={(e) => setNewGuardName(e.target.value)}
                    className="w-full p-3 border border-black focus:outline-none focus:ring-2 focus:ring-[#FF4F00] font-mono"
                    placeholder="E.g., John Doe"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-black text-white px-6 py-3 font-mono text-sm uppercase font-bold hover:bg-[#FF4F00] transition-colors shadow-[4px_4px_0px_#000] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0px_#000] active:translate-y-[4px] active:translate-x-[4px] active:shadow-none"
                >
                  Generate Credentials
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
