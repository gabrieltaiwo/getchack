"use client"

import { useState, useEffect } from "react"
import { signIn } from "next-auth/react"
import { useRouter, usePathname } from "next/navigation"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [branding, setBranding] = useState({ title: "EstateFlow", subtitle: "Portal Sign In" })
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (pathname.includes("/admin")) {
      setBranding({ title: "Admin Portal", subtitle: "Platform administration access" })
    } else if (pathname.includes("/aggregator")) {
      setBranding({ title: "Aggregator Portal", subtitle: "Property business administration" })
    } else if (pathname.includes("/portal")) {
      setBranding({ title: "Estate Portal", subtitle: "Estate management workspace" })
    }
  }, [pathname])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError("Invalid email or password. Please try again.")
      } else {
        router.push("/dashboard")
        router.refresh()
      }
    } catch (err) {
      setError("An unexpected system error occurred.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f9fafb] text-neutral-800 flex flex-col justify-between p-6 sm:p-8 font-sans">
      {/* Header bar */}
      <div className="max-w-6xl w-full mx-auto flex justify-between items-center py-2 border-b border-neutral-200/40 text-xs text-neutral-400">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
          </svg>
          <span className="font-bold text-neutral-600">EstateFlow Core</span>
        </div>
        <div>SECURE ACCESS</div>
      </div>

      {/* Main card */}
      <div className="w-full max-w-md mx-auto my-auto bg-white border border-neutral-200/60 p-8 rounded-md shadow-[0_4px_25px_-5px_rgba(0,0,0,0.03)]">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            {branding.title}
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            {branding.subtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3.5 bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-neutral-800 focus:border-transparent text-sm text-neutral-800 placeholder:text-neutral-400"
              placeholder="operator@estateflow.com"
              required
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 hover:text-neutral-900 transition-colors"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3.5 bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-neutral-800 focus:border-transparent text-sm text-neutral-800 placeholder:text-neutral-400"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-sm rounded-md transition-all duration-200 shadow-sm disabled:opacity-50 mt-2"
          >
            {loading ? "Signing in..." : "Sign In to Workspace"}
          </button>
        </form>
      </div>

      {/* Footer bar */}
      <div className="max-w-6xl w-full mx-auto flex flex-col sm:flex-row justify-between items-center py-2 border-t border-neutral-200/40 text-xs text-neutral-400 gap-2">
        <div>AUTHORIZED SYSTEM ACCESS.</div>
        <div>SECURE VERIFIED CONNECTION</div>
      </div>
    </div>
  )
}
