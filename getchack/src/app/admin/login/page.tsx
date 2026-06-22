"use client"

import { useState, useEffect } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"

export default function AdminLoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [cursorVisible, setCursorVisible] = useState(true)
  const [typed, setTyped] = useState("")
  const fullText = "SYSTEM.ROOT: AUTHORIZED ENTRY ONLY. CLEARANCE_LEVEL_4 REQUIRED."
  const router = useRouter()

  // Blinking cursor effect
  useEffect(() => {
    const blink = setInterval(() => setCursorVisible(v => !v), 530)
    return () => clearInterval(blink)
  }, [])

  // Typewriter effect
  useEffect(() => {
    let i = 0
    const type = setInterval(() => {
      setTyped(fullText.slice(0, i))
      i++
      if (i > fullText.length) clearInterval(type)
    }, 25)
    return () => clearInterval(type)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const result = await signIn("credentials", { email, password, redirect: false })
      if (result?.error) {
        setError("ACCESS_DENIED: INVALID_CREDENTIALS")
      } else {
        router.push("/admin/dashboard")
        router.refresh()
      }
    } catch {
      setError("SYSTEM_OFFLINE: UNABLE_TO_REACH_DATABASE")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="brutalist-font brutalist-bg" suppressHydrationWarning>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700;800&display=swap');
        
        .brutalist-font {
          font-family: 'JetBrains Mono', monospace;
        }

        .brutalist-bg {
          min-height: 100vh;
          background-color: #faf9f6;
          background-image: 
            linear-gradient(#f0eee9 1.5px, transparent 1.5px),
            linear-gradient(90deg, #f0eee9 1.5px, transparent 1.5px);
          background-size: 32px 32px;
          display: flex;
          flex-direction: column;
          position: relative;
        }

        .brutalist-border {
          border: 3px solid #111827;
        }

        .brutalist-shadow {
          box-shadow: 6px 6px 0px #111827;
        }

        .brutalist-shadow-sm {
          box-shadow: 3px 3px 0px #111827;
        }

        .brutalist-input {
          width: 100%;
          background: #ffffff;
          border: 3px solid #111827;
          border-radius: 0px;
          padding: 14px 16px;
          font-size: 14px;
          font-weight: 500;
          color: #111827;
          outline: none;
          transition: transform 0.1s, box-shadow 0.1s;
        }

        .brutalist-input:focus {
          transform: translate(-2px, -2px);
          box-shadow: 4px 4px 0px #111827;
        }

        .brutalist-btn {
          width: 100%;
          padding: 16px;
          background: #10b981;
          color: #ffffff;
          border: 3px solid #111827;
          border-radius: 0px;
          font-size: 14px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: transform 0.1s, box-shadow 0.1s, background-color 0.2s;
        }

        .brutalist-btn:hover:not(:disabled) {
          background-color: #059669;
          transform: translate(-3px, -3px);
          box-shadow: 7px 7px 0px #111827;
        }

        .brutalist-btn:active:not(:disabled) {
          transform: translate(2px, 2px);
          box-shadow: 1px 1px 0px #111827;
        }

        .brutalist-btn:disabled {
          background-color: #9ca3af;
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .terminal-block {
          background: #ffffff;
          border: 3px solid #111827;
          border-radius: 0px;
        }

        .bracket-label::before { content: "[ "; color: #6b7280; }
        .bracket-label::after { content: " ]"; color: #6b7280; }
      `}</style>

      {/* Top rigid header bar */}
      <div className="w-full border-b-[3px] border-[#111827] bg-white px-6 py-4 flex justify-between items-center relative z-20">
        <div className="flex items-center gap-4">
          <div className="w-6 h-6 brutalist-border bg-[#10b981] flex items-center justify-center">
            <span className="text-white font-black text-xs">ESM</span>
          </div>
          <span className="font-extrabold text-sm tracking-wider text-[#111827] uppercase">ESM Pro Admin Portal</span>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold text-[#111827]">
          <span className="bracket-label">SYS_ROOT</span>
          <span className="hidden sm:inline bg-[#111827] text-white px-2 py-0.5 select-none">ONLINE</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 relative z-10">
        <div className="w-full max-w-lg">

          {/* Live Terminal Typewriter Bar */}
          <div className="mb-6 brutalist-border bg-white px-4 py-3 text-xs font-bold text-[#111827] brutalist-shadow-sm flex items-center gap-2">
            <span className="text-[#10b981]">●</span>
            <span>{`> `}{typed}</span>
            <span className={`w-2 h-4 bg-[#111827] ${cursorVisible ? 'opacity-100' : 'opacity-0'}`} />
          </div>

          {/* Brutalist login container */}
          <div className="terminal-block p-8 brutalist-shadow relative">

            {/* Corner accent bracket markers */}
            <div className="absolute top-2 left-2 text-[#9ca3af] font-bold text-xs select-none">┌ ADMIN_SECURE ┐</div>
            <div className="absolute bottom-2 right-2 text-[#9ca3af] font-bold text-xs select-none">└ v2.16.2 ┘</div>

            <div className="mt-4 mb-8">
              <h1 className="text-[#111827] text-2xl font-black uppercase tracking-tight leading-none">
                Admin Verification
              </h1>
              <div className="mt-2 flex gap-2">
                <span className="bg-[#111827] text-white text-[10px] font-bold px-2 py-0.5 tracking-wider">ROOT_CLEARANCE</span>
                <span className="border border-[#111827] text-[#111827] text-[10px] font-bold px-2 py-0.5">TLS_SECURE</span>
              </div>
            </div>

            {error && (
              <div className="mb-6 brutalist-border bg-red-50 p-4 border-l-[8px] border-l-red-500">
                <div className="text-red-800 text-xs font-bold uppercase tracking-wider">⚠️ System Error Alert</div>
                <p className="text-red-700 text-xs mt-1 font-semibold">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[#111827] text-xs font-extrabold uppercase mb-2 tracking-wider">
                  $ EMAIL_ADDRESS
                </label>
                <input
                  className="brutalist-input"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="sysadmin@esmpro.com"
                  required
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-[#111827] text-xs font-extrabold uppercase tracking-wider">
                    $ SECURITY_KEY
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[#6b7280] text-xs font-bold hover:text-[#111827] transition-colors"
                  >
                    {showPassword ? "[ HIDE ]" : "[ SHOW ]"}
                  </button>
                </div>
                <input
                  className="brutalist-input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                />
              </div>

              <button type="submit" disabled={loading} className="brutalist-btn mt-2">
                {loading ? "Authenticating_Session..." : "Initiate System Session ➔"}
              </button>
            </form>
          </div>

          {/* Access Disclaimer */}
          <div className="mt-8 text-center text-[10px] text-[#6b7280] font-bold uppercase tracking-wider">
            ⚠️ Warning: Unauthorised access attempts are flagged and logged locally.
          </div>

        </div>
      </div>

      {/* Footer rigid bar */}
      <div className="w-full border-t-[3px] border-[#111827] bg-white px-6 py-3 flex flex-wrap justify-between items-center gap-2 relative z-20 text-[10px] font-bold text-[#6b7280]">
        <span>HOST: SECURE_PORTAL_GATEWAY</span>
        <span>LATENCY: 14MS</span>
        <span>PRISMA_DB: ACTIVE</span>
      </div>
    </main>
  )
}
