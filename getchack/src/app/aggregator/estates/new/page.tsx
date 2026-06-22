"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function NewEstatePage() {
  const [formData, setFormData] = useState({
    name: "",
    address: ""
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/portal/estates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!res.ok) throw new Error("Failed to create estate")

      router.push("/aggregator/dashboard")
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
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
              <span className="text-xs uppercase tracking-widest font-semibold text-slate-400 block mb-2">Registration Node</span>
              <h1 className="serif-font text-4xl md:text-5xl font-light tracking-tight text-slate-900 leading-none">
                Register <span className="italic font-normal">New Estate</span>
              </h1>
            </div>
            <div className="md:col-span-4 text-left md:text-right md:pt-4">
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs md:ml-auto">
                Provision a new physical real estate community under consolidated ESM Pro control structure.
              </p>
            </div>
          </div>
          
          <div className="w-full h-[1px] bg-slate-200 mt-8" />
        </header>

        {/* Content Form */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4 pr-0 md:pr-8">
            <h3 className="serif-font text-lg font-semibold text-slate-800 mb-2">Corporate Identity</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every estate node requires a legally bound block name and precise geographic routing descriptors for dispatch logistics.
            </p>
          </div>

          <div className="md:col-span-8">
            <form onSubmit={handleSubmit} className="swiss-card p-8 md:p-10 space-y-6">
              {error && (
                <div className="p-4 text-xs font-medium text-red-950 bg-red-50/50 border border-red-200 rounded">
                  <span className="font-bold">Error:</span> {error}
                </div>
              )}
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Estate Block Name</label>
                  <input
                    required
                    type="text"
                    className="swiss-input"
                    placeholder="e.g. Oakridge Heights Residences"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Geographic Address Ledger</label>
                  <textarea
                    required
                    className="swiss-input min-h-[120px] resize-none"
                    placeholder="e.g. Blocks 1-12, Waterfront Highway Blvd, Annex IV"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                  />
                </div>

                <div className="pt-4 flex flex-col sm:flex-row gap-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="swiss-btn flex-1"
                  >
                    {loading ? "Registering Node..." : "Register Estate Node"}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="swiss-btn-sec flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <footer className="mt-20 pt-8 border-t border-slate-200/50 text-[10px] text-slate-400 flex flex-col sm:flex-row justify-between gap-4 font-mono">
        <div>ESM PRO CONSOLE // SYSTEM REGISTER</div>
        <div>ESTATE DEPLOYMENT AGENT V1.0</div>
      </footer>
    </div>
  )
}
