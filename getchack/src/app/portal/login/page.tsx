"use client"

import { useState, useEffect } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"

export default function PortalLoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [time, setTime] = useState("")
  const router = useRouter()

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const result = await signIn("credentials", { email, password, redirect: false })
      if (result?.error) {
        setError("AUTHENTICATION FAILED: INVALID CREDENTIALS.")
      } else {
        router.push("/portal/dashboard")
        router.refresh()
      }
    } catch {
      setError("SYSTEM ERROR: FAILED TO PROCESS LOGIN.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white font-mono text-black selection:bg-[#FF4F00] selection:text-white relative">
      
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "20px 20px", opacity: 0.05 }} />

      {/* Header Info */}
      <div className="absolute top-6 left-6 right-6 flex justify-between uppercase tracking-widest text-xs font-bold z-10">
        <div>
          <span className="bg-black text-white px-2 py-1 mr-2">SYS</span>
          <span>ESTATE PORTAL NODE v3.0</span>
        </div>
        <div className="hidden sm:block">
          SYS_TIME: {time}
        </div>
      </div>

      {/* Main Login Block */}
      <div className="w-full max-w-lg border border-black bg-white shadow-[8px_8px_0px_#000] relative z-10 flex flex-col">
        {/* Header */}
        <div className="border-b border-black p-6 bg-[#FF4F00] text-white">
          <h1 className="text-4xl font-black uppercase tracking-tighter">ESM</h1>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">SECURE TERMINAL LOGIN</p>
        </div>

        {/* Form Area */}
        <div className="p-8">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-widest leading-relaxed font-bold">
              AUTHORIZED PERSONNEL ONLY.
              <br />
              ENTER CREDENTIALS TO ACCESS THE MANAGEMENT DASHBOARD.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 border border-black bg-black text-[#FF4F00] text-xs font-bold uppercase tracking-widest">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-2">
                OPERATOR ID (EMAIL)
              </label>
              <input
                className="w-full border border-black p-4 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent font-bold placeholder-gray-300"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="MANAGER@ESMPRO.COM"
                required
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold uppercase tracking-widest">
                  ACCESS KEY (PASSWORD)
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] font-black uppercase tracking-widest hover:text-[#FF4F00] transition-colors"
                >
                  [{showPassword ? "HIDE" : "SHOW"}]
                </button>
              </div>
              <input
                className="w-full border border-black p-4 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent font-bold placeholder-gray-300"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="********"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full border border-black bg-black text-white font-bold text-sm uppercase tracking-widest p-5 hover:bg-[#FF4F00] hover:text-white transition-colors disabled:opacity-50 mt-4 shadow-[2px_2px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
            >
              {loading ? "AUTHENTICATING..." : "INITIATE LOGIN SEQUENCE"}
            </button>
          </form>
        </div>
      </div>

      {/* Footer Info */}
      <div className="absolute bottom-6 left-6 right-6 flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400 z-10">
        <div>ID: MANAGER_PORTAL</div>
        <div className="text-right">SECURE CONNECTION ESTABLISHED</div>
      </div>

    </div>
  )
}
