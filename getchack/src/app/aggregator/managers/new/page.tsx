"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface Estate {
  id: string
  name: string
}

export default function NewManagerPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    estateId: ""
  })
  const [estates, setEstates] = useState<Estate[]>([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetch("/api/portal/estates")
      .then(res => res.json())
      .then(data => {
        setEstates(data)
        setFetching(false)
      })
      .catch(() => {
        setError("Failed to load estates")
        setFetching(false)
      })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/portal/managers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to create manager")

      router.push("/aggregator/dashboard")
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400 font-mono text-[10px] uppercase tracking-widest">
        Initializing secure operational session...
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6 md:p-12 max-w-4xl mx-auto flex flex-col justify-between">
      <div>
        {/* Navigation & Breadcrumb */}
        <header className="mb-12 md:mb-20">
          <button
            onClick={() => router.back()}
            className="group flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-900 transition-colors mb-8"
          >
            <span className="inline-block transition-transform group-hover:-translate-x-1">←</span>
            Back to Console
          </button>
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-8">
              <span className="text-xs uppercase tracking-widest font-semibold text-slate-400 block mb-2">Personnel Onboarding Node</span>
              <h1 className="serif-font text-4xl md:text-5xl font-light tracking-tight text-slate-900 leading-none">
                Onboard <span className="italic font-normal">Estate Operator</span>
              </h1>
            </div>
            <div className="md:col-span-4 text-left md:text-right md:pt-4">
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs md:ml-auto">
                Provision and delegate operational credentials to an approved estate manager.
              </p>
            </div>
          </div>
          
          <div className="w-full h-[1px] bg-slate-200 mt-8" />
        </header>

        {/* Content Form */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4 pr-0 md:pr-8">
            <h3 className="serif-font text-lg font-semibold text-slate-800 mb-2">Authority Delegation</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Assigned managers are granted exclusive administrative rights over their designated estate node, including billing operations and visitor logs.
            </p>
          </div>

          <div className="md:col-span-8">
            <form onSubmit={handleSubmit} className="swiss-card p-8 md:p-10 space-y-6">
              {error && (
                <div className="p-4 text-xs font-medium text-red-950 bg-red-50/50 border border-red-200 rounded">
                  <span className="font-bold">Error:</span> {error}
                </div>
              )}
              
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Designated Estate Block</label>
                  <select
                    required
                    className="swiss-input appearance-none bg-no-repeat bg-[right_16px_center]"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%230f172a'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M19.5 8.25l-7.5 7.5-7.5-7.5'/%3E%3C/svg%3E")`, backgroundSize: '16px' }}
                    value={formData.estateId}
                    onChange={(e) => setFormData({...formData, estateId: e.target.value})}
                  >
                    <option value="">Select designated block...</option>
                    {estates.map(e => (
                      <option key={e.id} value={e.id}>{e.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">First Name</label>
                    <input
                      required
                      type="text"
                      className="swiss-input"
                      placeholder="e.g. Jean"
                      value={formData.firstName}
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Last Name</label>
                    <input
                      required
                      type="text"
                      className="swiss-input"
                      placeholder="e.g. Dupont"
                      value={formData.lastName}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Corporate Email Address</label>
                  <input
                    required
                    type="email"
                    className="swiss-input"
                    placeholder="manager@esm-pro.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Operational Password</label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[9px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
                    >
                      {showPassword ? "Hide Credentials" : "Show Credentials"}
                    </button>
                  </div>
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    className="swiss-input"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                </div>

                <div className="pt-4 flex flex-col sm:flex-row gap-4">
                  <button
                    type="submit"
                    disabled={loading || estates.length === 0}
                    className="swiss-btn flex-1"
                  >
                    {loading ? "Provisioning Access..." : "Onboard Operator"}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="swiss-btn-sec flex-1"
                  >
                    Cancel
                  </button>
                </div>

                {estates.length === 0 && (
                  <p className="text-[10px] text-red-700 text-center mt-2 font-mono uppercase tracking-wider">
                    [System Lock: An active estate block is required prior to onboarding an operator]
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      <footer className="mt-20 pt-8 border-t border-slate-200/50 text-[10px] text-slate-400 flex flex-col sm:flex-row justify-between gap-4 font-mono">
        <div>ESM PRO CONSOLE // SYSTEM REGISTER</div>
        <div>OPERATOR DEPLOYMENT AGENT V1.0</div>
      </footer>
    </div>
  )
}
