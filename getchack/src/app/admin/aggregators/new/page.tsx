"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

export default function NewAggregatorPage() {
  const [formData, setFormData] = useState({
    companyName: "",
    adminFirstName: "",
    adminLastName: "",
    adminEmail: "",
    password: ""
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/admin/aggregators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to onboard aggregator")

      router.push("/admin/dashboard")
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col brutalist-font pb-20">
      {/* TOP NAVIGATION BAR */}
      <nav className="w-full border-b-[3px] border-[#111827] bg-white px-6 py-4 flex justify-between items-center relative z-30">
        <div className="flex items-center gap-4">
          <div className="w-7 h-7 brutalist-border bg-[#10b981] flex items-center justify-center">
            <span className="text-white font-black text-sm">Q</span>
          </div>
          <span className="font-extrabold text-sm tracking-wider text-[#111827] uppercase">ESM Admin Console</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="bracket-label text-xs font-bold uppercase text-[#6b7280] hidden sm:inline">SYS_ROOT</span>
          <button 
            onClick={() => signOut()}
            className="bg-[#ef4444] text-white text-[10px] font-extrabold px-3 py-1.5 brutalist-border brutalist-shadow-sm uppercase tracking-wide hover:translate-y-[-2px] hover:translate-x-[-2px] active:translate-y-[1px] active:translate-x-[1px] transition-all hover:bg-red-600"
          >
            SIGN_OUT
          </button>
        </div>
      </nav>

      {/* MAIN CONTAINER */}
      <div className="max-w-2xl w-full mx-auto px-6 mt-10">
        <header className="mb-8 border-b-[3px] border-[#111827] pb-6">
          <button 
            onClick={() => router.back()} 
            className="text-xs font-extrabold uppercase text-[#6b7280] hover:text-[#111827] mb-6 inline-block transition-colors"
          >
            [ ← BACK_TO_DASHBOARD ]
          </button>
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#111827]">
            Onboard Tenant Node
          </h1>
          <p className="text-xs text-[#6b7280] mt-2 font-bold uppercase tracking-wider">
            {`> `}DEPLOY A NEW ISOLATED MULTI-TENANT WORKSPACE ENVIRONMENT
          </p>
        </header>

        <form onSubmit={handleSubmit} className="terminal-block brutalist-border p-8 brutalist-shadow space-y-6 bg-white">
          {error && (
            <div className="p-4 text-xs font-bold text-red-800 bg-red-50 border-[3px] border-red-500">
              <span className="block uppercase tracking-wider mb-1">⚠️ SYSTEM_ERROR:</span>
              {error}
            </div>
          )}
          
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-[#111827] uppercase tracking-wider block">$ COMPANY_NAME</label>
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
                <label className="text-xs font-extrabold text-[#111827] uppercase tracking-wider block">$ FIRST_NAME</label>
                <input
                  required
                  className="brutalist-input"
                  placeholder="JOHN"
                  value={formData.adminFirstName}
                  onChange={(e) => setFormData({...formData, adminFirstName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#111827] uppercase tracking-wider block">$ LAST_NAME</label>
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
              <label className="text-xs font-extrabold text-[#111827] uppercase tracking-wider block">$ ADMIN_EMAIL</label>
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
                <label className="text-xs font-extrabold text-[#111827] uppercase tracking-wider block">$ SECURITY_KEY</label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] font-bold uppercase tracking-widest text-[#6b7280] hover:text-[#111827]"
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

            <button
              disabled={loading}
              className="brutalist-btn mt-6"
            >
              {loading ? "DEPLOYING_TENANT..." : "DEPLOY_TENANT_NODE ➔"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
