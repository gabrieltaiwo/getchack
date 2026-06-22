"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"

const STATS = [
  { value: "240+", label: "Estates Networked" },
  { value: "18k", label: "Residents Managed" },
  { value: "₦2.4B", label: "Billing Processed" },
  { value: "99.9%", label: "Platform Uptime" },
]

export default function AggregatorLoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const result = await signIn("credentials", { email, password, redirect: false })
      if (result?.error) {
        setError("Invalid credentials. Please check your email and password.")
      } else {
        router.push("/aggregator/dashboard")
        router.refresh()
      }
    } catch {
      setError("Connection error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      {/* ── LEFT PANEL: Swiss-Style Editorial Grid ────────────────────── */}
      <div className="lg:w-[50%] p-8 md:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#e2e8f0]">
        
        {/* Logo / Brand Info */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#0f172a] flex items-center justify-center">
            <span className="text-white font-extrabold text-sm tracking-widest">E</span>
          </div>
          <span className="text-[#0f172a] font-bold text-sm tracking-widest uppercase">ESM Pro</span>
        </div>

        {/* Large Typographic Swiss Heading */}
        <div className="my-16 lg:my-0 max-w-lg">
          <span className="text-xs font-bold text-[#64748b] tracking-widest uppercase block mb-4">
            Consolidated Infrastructure
          </span>
          <h2 className="serif-font text-4xl md:text-5xl lg:text-6xl text-[#0f172a] font-normal leading-[1.1] tracking-tight">
            Bridging estates, <br />
            <span className="italic">empowering</span> operators.
          </h2>
          <p className="text-[#64748b] text-sm md:text-base mt-6 leading-relaxed max-w-md">
            The aggregator core unifies multiple property domains into an organized, high-throughput management architecture.
          </p>
        </div>

        {/* Clean Editorial Stats Layout */}
        <div>
          <div className="w-full h-[1px] bg-[#e2e8f0] mb-8" />
          <div className="grid grid-cols-2 gap-x-8 gap-y-6">
            {STATS.map((stat, i) => (
              <div key={i} className="flex flex-col">
                <span className="serif-font text-3xl font-bold text-[#0f172a] tracking-tight">{stat.value}</span>
                <span className="text-xs font-semibold text-[#64748b] uppercase tracking-wider mt-1">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ── RIGHT PANEL: Balanced Minimalist Form ─────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-8 md:p-16">
        <div className="w-full max-w-md">
          
          <div className="mb-10">
            <div className="inline-block bg-[#f1f5f9] text-[#475569] text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded mb-4">
              Aggregator Console
            </div>
            <h1 className="serif-font text-3xl font-semibold text-[#0f172a] tracking-tight">
              Console Verification
            </h1>
            <p className="text-[#64748b] text-sm mt-2 leading-relaxed">
              Sign in to coordinate your registered estate nodes and operations.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded flex gap-3 items-start">
              <svg className="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div className="text-xs text-red-800 font-medium">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-[#0f172a] uppercase tracking-widest mb-2">
                Email Address
              </label>
              <input
                className="swiss-input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@esm-pro.io"
                required
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-[#0f172a] uppercase tracking-widest">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-xs font-semibold text-[#64748b] hover:text-[#0f172a] transition-colors"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                className="swiss-input"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="swiss-btn mt-2">
              {loading ? "Verifying..." : "Access Console"}
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-[#e2e8f0] flex justify-between text-[11px] text-[#94a3b8] font-medium tracking-wide">
            <span>ESM SYSTEMS CO.</span>
            <span>SECURED HUB</span>
          </div>

        </div>
      </div>
    </div>
  )
}
