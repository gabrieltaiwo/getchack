"use client"

import { useState, useEffect } from "react"
import { signOut } from "next-auth/react"
import { useRouter } from "next/navigation"

interface Aggregator {
  id: string
  name: string
  createdAt: string
  _count: { estates: number }
  managers: { firstName: string, lastName: string, email: string }[]
}

export default function AdminDashboard() {
  const [aggregators, setAggregators] = useState<Aggregator[]>([])
  const [loading, setLoading] = useState(true)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [formData, setFormData] = useState({ companyName: "", adminFirstName: "", adminLastName: "", adminEmail: "", password: "" })
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchAggregators()
  }, [])

  const fetchAggregators = async () => {
    try {
      const res = await fetch("/api/admin/aggregators")
      const data = await res.json()
      if (Array.isArray(data)) setAggregators(data)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAdding(true)
    setError("")

    try {
      const res = await fetch("/api/admin/aggregators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to onboard")

      setFormData({ companyName: "", adminFirstName: "", adminLastName: "", adminEmail: "", password: "" })
      setIsDrawerOpen(false)
      fetchAggregators()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col brutalist-font pb-20">
      
      {/* Drawer Overlay */}
      {isDrawerOpen && (
        <div 
          className="fixed inset-0 bg-[#111827]/30 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      {/* Drawer Body - Pure Brutalist Sheet */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-black z-50 transform transition-transform duration-300 ease-out shadow-[-4px_0_0_#FF4F00] p-8 flex flex-col ${isDrawerOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex justify-between items-center mb-8 border-b border-black pb-4">
           <h2 className="text-lg font-bold uppercase text-black tracking-tight">[ Onboard Tenant Node ]</h2>
           <button 
             onClick={() => setIsDrawerOpen(false)} 
             className="text-black hover:bg-black hover:text-white px-3 py-1 border border-black text-sm font-bold transition-colors shadow-[2px_2px_0px_#FF4F00] hover:shadow-none hover:translate-y-[2px] hover:translate-x-[2px]"
           >
             [X]
           </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
          <div className="space-y-6 overflow-y-auto pr-1">
            {error && (
              <div className="p-4 text-xs font-bold text-white bg-black border border-[#FF4F00]">
                <span className="block uppercase tracking-wider mb-1 text-[#FF4F00]">⚠️ SYSTEM_ERROR:</span>
                {error}
              </div>
            )}
            
            <div className="space-y-5">
               <div className="space-y-2">
                 <label className="text-xs font-bold text-black uppercase tracking-wider block">$ COMPANY_NAME</label>
                 <input
                   required
                   className="brutalist-input"
                   placeholder="e.g. PARAMOUNT_PROPERTIES"
                   value={formData.companyName}
                   onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                 />
               </div>

               <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-black uppercase tracking-wider block">$ FIRST_NAME</label>
                   <input
                     required
                     className="brutalist-input"
                     placeholder="JOHN"
                     value={formData.adminFirstName}
                     onChange={(e) => setFormData({...formData, adminFirstName: e.target.value})}
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-black uppercase tracking-wider block">$ LAST_NAME</label>
                   <input
                     required
                     className="brutalist-input"
                     placeholder="DOE"
                     value={formData.adminLastName}
                     onChange={(e) => setFormData({...formData, adminLastName: e.target.value})}
                   />
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-xs font-bold text-black uppercase tracking-wider block">$ ADMIN_EMAIL</label>
                 <input
                   required
                   type="email"
                   className="brutalist-input"
                   placeholder="admin@paramount.com"
                   value={formData.adminEmail}
                   onChange={(e) => setFormData({...formData, adminEmail: e.target.value})}
                 />
               </div>

               <div className="space-y-2">
                 <div className="flex justify-between items-center">
                   <label className="text-xs font-bold text-black uppercase tracking-wider block">$ SECURITY_KEY</label>
                   <button
                     type="button"
                     onClick={() => setShowPassword(!showPassword)}
                     className="text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-[#FF4F00]"
                   >
                     {showPassword ? "[ HIDE ]" : "[ SHOW ]"}
                   </button>
                 </div>
                 <input
                   required
                   type={showPassword ? "text" : "password"}
                   className="brutalist-input"
                   placeholder="••••••••"
                   value={formData.password}
                   onChange={(e) => setFormData({...formData, password: e.target.value})}
                 />
               </div>
            </div>
          </div>

          <button
            disabled={adding}
            className="brutalist-btn mt-6"
          >
            {adding ? "DEPLOYING_TENANT..." : "DEPLOY_TENANT_NODE ➔"}
          </button>
        </form>
      </div>

      {/* TOP NAVIGATION BAR */}
      <nav className="w-full border-b border-black bg-white px-6 py-4 flex justify-between items-center relative z-30">
        <div className="flex items-center gap-4">
          <div className="w-7 h-7 brutalist-border bg-black flex items-center justify-center shadow-[2px_2px_0px_#FF4F00]">
            <span className="text-white font-bold text-sm">Q</span>
          </div>
          <span className="font-bold text-sm tracking-wider text-black uppercase">ESM Admin Console</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="bracket-label text-xs font-bold uppercase text-gray-500 hidden sm:inline">SYS_ROOT</span>
          <button 
            onClick={() => signOut()}
            className="bg-white text-black border border-black text-[10px] font-bold px-4 py-2 brutalist-shadow-sm uppercase tracking-widest hover:translate-y-[-2px] hover:translate-x-[-2px] hover:bg-black hover:text-white transition-all hover:shadow-[2px_2px_0px_#FF4F00]"
          >
            SIGN_OUT
          </button>
        </div>
      </nav>

      {/* MAIN CONTAINER */}
      <div className="max-w-6xl w-full mx-auto px-6 mt-10">
        
        {/* HEADER ROW */}
        <header className="flex flex-col sm:flex-row justify-between items-baseline mb-8 gap-4 border-b border-black pb-6">
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-tight text-black">
              Platform Control Center
            </h1>
            <p className="text-xs text-gray-500 mt-2 font-bold uppercase tracking-wider">
              {`> `}GLOBAL SYSTEM OPERATIONAL TELEMETRY & SaaS TENANTS
            </p>
          </div>
          
          <span className="text-xs font-bold text-[#FF4F00] bg-black brutalist-border px-3 py-1.5 brutalist-shadow-sm uppercase tracking-wider">
             {aggregators.length} ACTIVE_NODES
          </span>
        </header>

        {/* ACTION CARDS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <button 
            onClick={() => setIsDrawerOpen(true)} 
            className="p-6 bg-white brutalist-border rounded-none text-left brutalist-shadow hover:translate-y-[-3px] hover:translate-x-[-3px] hover:shadow-[4px_4px_0px_#FF4F00] active:translate-y-[1px] active:translate-x-[1px] active:shadow-[2px_2px_0px_#FF4F00] transition-all group"
          >
             <div className="w-10 h-10 bg-black brutalist-border flex items-center justify-center mb-4 text-[#FF4F00] shadow-[2px_2px_0px_#FF4F00]">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2.5" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
                </svg>
             </div>
             <h3 className="text-sm font-bold text-black uppercase tracking-wider font-mono">
               + ONBOARD TENANT
             </h3>
             <p className="text-[11px] text-gray-600 mt-2 leading-relaxed font-bold">
               Deploy a new isolated multi-tenant database workspace environment.
             </p>
          </button>

          <div className="p-6 bg-white brutalist-border select-none text-left relative overflow-hidden text-gray-400 opacity-60">
             <div className="absolute top-2 right-2 bg-black text-white text-[8px] font-bold px-1.5 py-0.5 border border-black shadow-[2px_2px_0px_black]">
               BLOCKED
             </div>
             <div className="w-10 h-10 bg-white brutalist-border flex items-center justify-center mb-4 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
             </div>
             <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider font-mono">
               TELEMETRY MONITOR
             </h3>
             <p className="text-[11px] text-gray-400 mt-2 font-bold leading-relaxed">
               Global edge request counts, routing latency matrices, and API logs.
             </p>
          </div>

          <div className="p-6 bg-white brutalist-border select-none text-left relative overflow-hidden text-gray-400 opacity-60">
             <div className="absolute top-2 right-2 bg-black text-white text-[8px] font-bold px-1.5 py-0.5 border border-black shadow-[2px_2px_0px_black]">
               BLOCKED
             </div>
             <div className="w-10 h-10 bg-white brutalist-border flex items-center justify-center mb-4 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2.5" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path>
                </svg>
             </div>
             <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider font-mono">
               GLOBAL CONFIG
             </h3>
             <p className="text-[11px] text-gray-400 mt-2 font-bold leading-relaxed">
               Manage platform subscription rate schemas and global TTL.
             </p>
          </div>
        </div>

        {/* LEDGER DATABASE BOX */}
        <div className="terminal-block brutalist-border p-6 brutalist-shadow bg-white">
           <h2 className="text-xs font-bold uppercase tracking-widest text-black mb-6 flex items-center gap-2">
             <span className="w-2.5 h-2.5 rounded-none bg-[#FF4F00] inline-block shadow-[2px_2px_0px_black] animate-pulse" />
             ACTIVE_TENANT_NODE_REGISTRY
           </h2>
           
           {loading ? (
             <div className="p-12 text-center text-xs text-[#FF4F00] font-bold animate-pulse uppercase tracking-widest bg-black border border-black shadow-[4px_4px_0px_#FF4F00]">
               [ RETRIEVING CORE SECURE DATA... ]
             </div>
           ) : aggregators.length === 0 ? (
             <div className="text-center py-12 text-gray-400 font-bold uppercase tracking-widest">
                [ NO ACTIVE REGISTRATIONS ENROLLED ]
             </div>
           ) : (
             <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                 <thead>
                   <tr className="border-b border-black text-black text-[10px] uppercase font-bold tracking-widest bg-white">
                     <th className="pb-3 pt-2 px-3 border-r border-black">Company Node</th>
                     <th className="pb-3 pt-2 px-3 border-r border-black">Lead Administrator</th>
                     <th className="pb-3 pt-2 px-3 text-center border-r border-black">Connected Estates</th>
                     <th className="pb-3 pt-2 px-3 text-right">Deployment Timestamp</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-black text-xs font-mono font-medium">
                   {aggregators.map((agg) => (
                     <tr key={agg.id} className="hover:bg-gray-100 transition-all group">
                       <td className="py-4 px-3 border-r border-black">
                         <div className="font-bold text-black uppercase text-sm group-hover:text-[#FF4F00]">
                           {agg.name}
                         </div>
                         <div className="text-[9px] text-gray-500 font-bold mt-1 uppercase">
                           NODE_ID: {agg.id}
                         </div>
                       </td>
                       <td className="py-4 px-3 border-r border-black">
                         <div className="font-bold text-black uppercase">
                            {agg.managers[0]?.firstName} {agg.managers[0]?.lastName}
                         </div>
                         <div className="text-[10px] text-gray-500 mt-0.5 font-bold uppercase">{agg.managers[0]?.email || "NO_EMAIL_LISTED"}</div>
                       </td>
                       <td className="py-4 px-3 text-center border-r border-black">
                         <span className="bg-black text-white border border-black px-2.5 py-1 text-[10px] font-bold uppercase shadow-[2px_2px_0px_#FF4F00]">
                           {agg._count.estates} estates
                         </span>
                       </td>
                       <td className="py-4 px-3 text-right text-black font-bold uppercase">
                         {new Date(agg.createdAt).toISOString().replace("T", " ").substring(0, 19)}
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           )}
        </div>
      </div>
    </div>
  )
}
