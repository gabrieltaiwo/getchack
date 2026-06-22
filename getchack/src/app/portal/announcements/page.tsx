"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

export default function PortalAnnouncements() {
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [newAnnouncement, setNewAnnouncement] = useState({ title: "", body: "", priority: "NORMAL" })
  const router = useRouter()

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch("/api/portal/announcements")
      if (res.ok) {
        const data = await res.json()
        setAnnouncements(data)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("/api/portal/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAnnouncement),
      })
      if (res.ok) {
        setIsCreating(false)
        setNewAnnouncement({ title: "", body: "", priority: "NORMAL" })
        fetchAnnouncements()
      } else {
        alert("Failed to create announcement")
      }
    } catch (e) {
      console.error(e)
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
            <button onClick={() => router.push("/portal/dashboard")} className="w-full flex items-center justify-between px-6 py-4 text-black font-bold text-xs border-b border-black transition-colors hover:bg-black hover:text-white uppercase tracking-widest">
              <span>Dashboard</span>
              <span className="opacity-0 hover:opacity-100">→</span>
            </button>
            <button onClick={() => router.push("/portal/residents")} className="w-full flex items-center justify-between px-6 py-4 text-black font-bold text-xs border-b border-black transition-colors hover:bg-black hover:text-white uppercase tracking-widest">
              <span>Residents</span>
              <span className="opacity-0 hover:opacity-100">→</span>
            </button>
            <button onClick={() => router.push("/portal/payments")} className="w-full flex items-center justify-between px-6 py-4 text-black font-bold text-xs border-b border-black transition-colors hover:bg-black hover:text-white uppercase tracking-widest">
              <span>Payments</span>
              <span className="opacity-0 hover:opacity-100">→</span>
            </button>
            <button onClick={() => router.push("/portal/guards")} className="w-full flex items-center justify-between px-6 py-4 text-black font-bold text-xs border-b border-black transition-colors hover:bg-black hover:text-white uppercase tracking-widest">
              <span>Guards</span>
              <span className="opacity-0 hover:opacity-100">→</span>
            </button>
            <button className="w-full flex items-center justify-between px-6 py-4 bg-black text-white font-bold text-xs border-b border-black transition-colors hover:text-[#FF4F00] uppercase tracking-widest">
              <span>Announcements</span>
              <span className="text-[#FF4F00]">●</span>
            </button>
          </nav>
        </div>
        <div className="p-6 border-t border-black">
          <button onClick={() => signOut({ callbackUrl: "/portal/login" })} className="w-full py-3 border-2 border-black text-xs font-bold uppercase tracking-widest hover:bg-[#FF4F00] hover:text-white hover:border-[#FF4F00] transition-colors">
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto">
        <header className="border-b border-black p-8 md:p-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">Announcements</h2>
            <p className="mt-2 text-sm font-bold uppercase tracking-widest text-gray-500">
              Broadcast messages to residents
            </p>
          </div>
          <button 
            onClick={() => setIsCreating(true)}
            className="bg-[#FF4F00] text-white px-8 py-4 font-bold uppercase tracking-widest text-sm hover:bg-black transition-colors flex items-center gap-2"
          >
            <span className="text-xl leading-none">+</span> NEW BROADCAST
          </button>
        </header>

        <div className="p-8 md:p-12">
          {isCreating && (
            <div className="mb-12 border-2 border-black bg-gray-50">
              <div className="border-b-2 border-black p-4 bg-[#FF4F00] text-white font-black uppercase tracking-widest flex justify-between items-center">
                <span>Compose Broadcast</span>
                <button onClick={() => setIsCreating(false)} className="hover:text-black transition-colors">✕</button>
              </div>
              <form onSubmit={handleCreate} className="p-6 space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2">Title</label>
                  <input 
                    type="text" 
                    required
                    value={newAnnouncement.title}
                    onChange={e => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
                    className="w-full border-2 border-black p-3 font-mono focus:outline-none focus:border-[#FF4F00]"
                    placeholder="E.g. Scheduled Power Outage"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2">Body</label>
                  <textarea 
                    required
                    rows={4}
                    value={newAnnouncement.body}
                    onChange={e => setNewAnnouncement({...newAnnouncement, body: e.target.value})}
                    className="w-full border-2 border-black p-3 font-mono focus:outline-none focus:border-[#FF4F00] resize-y"
                    placeholder="Message content..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2">Priority</label>
                  <select 
                    value={newAnnouncement.priority}
                    onChange={e => setNewAnnouncement({...newAnnouncement, priority: e.target.value})}
                    className="w-full border-2 border-black p-3 font-mono focus:outline-none focus:border-[#FF4F00] appearance-none rounded-none bg-white"
                  >
                    <option value="NORMAL">NORMAL</option>
                    <option value="IMPORTANT">IMPORTANT</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-black text-white px-8 py-4 font-bold uppercase tracking-widest text-sm hover:bg-[#FF4F00] transition-colors">
                  SEND BROADCAST
                </button>
              </form>
            </div>
          )}

          {loading ? (
            <div className="flex animate-pulse space-x-4 p-4 border-2 border-black">
              <div className="h-12 w-12 bg-gray-200"></div>
              <div className="flex-1 space-y-4 py-1">
                <div className="h-4 bg-gray-200 w-3/4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200"></div>
                  <div className="h-4 bg-gray-200 w-5/6"></div>
                </div>
              </div>
            </div>
          ) : announcements.length === 0 ? (
            <div className="border-2 border-black border-dashed p-12 text-center">
              <p className="text-gray-500 font-bold uppercase tracking-widest">No announcements broadcasted yet.</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {announcements.map((ann) => (
                <div key={ann.id} className="border-2 border-black relative group">
                  <div className="absolute top-0 left-0 w-2 h-full" style={{
                    backgroundColor: ann.priority === 'URGENT' ? '#EF4444' : ann.priority === 'IMPORTANT' ? '#F59E0B' : '#000000'
                  }}></div>
                  <div className="p-6 pl-8">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-bold uppercase">{ann.title}</h3>
                      <span className="text-xs font-bold uppercase tracking-widest px-2 py-1 border border-black" style={{
                        color: ann.priority === 'URGENT' ? '#EF4444' : ann.priority === 'IMPORTANT' ? '#F59E0B' : '#000000',
                        borderColor: ann.priority === 'URGENT' ? '#EF4444' : ann.priority === 'IMPORTANT' ? '#F59E0B' : '#000000'
                      }}>
                        {ann.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{ann.body}</p>
                    <div className="mt-6 text-xs text-gray-400 font-bold uppercase tracking-widest border-t border-dashed border-gray-300 pt-4">
                      Broadcasted: {new Date(ann.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
