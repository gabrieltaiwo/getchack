import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f9fafb] text-neutral-900 flex flex-col justify-between p-6 sm:p-8 font-sans">
      {/* Navbar header */}
      <header className="max-w-6xl w-full mx-auto flex justify-between items-center py-4 border-b border-neutral-200/60">
        <div className="flex items-center gap-2">
          <svg className="w-6 h-6 text-neutral-800" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
          </svg>
          <span className="font-extrabold text-lg tracking-tight text-neutral-900">EstateFlow</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-neutral-500 font-medium px-2.5 py-1 bg-neutral-100 rounded-md">v2.4.0 // STABLE</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-md w-full mx-auto my-auto bg-white border border-neutral-200/60 p-8 rounded-md shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-neutral-900 rounded-md flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Welcome to EstateFlow</h1>
          <p className="text-sm text-neutral-500 mt-2">
            The modern standard in properties administration, automated visitor registries, and multi-tenant financials.
          </p>
        </div>

        <div className="space-y-4">
          <Link 
            href="/login" 
            className="flex items-center justify-between p-4 bg-neutral-900 hover:bg-neutral-800 text-white rounded-md font-semibold transition-all duration-200 shadow-sm"
          >
            <span>Access Portal</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
            </svg>
          </Link>

          <Link 
            href="/admin/dashboard" 
            className="flex items-center justify-between p-4 bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-md font-semibold transition-all duration-200"
          >
            <span>Platform Super-Admin</span>
            <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0–"></path>
            </svg>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto flex flex-col sm:flex-row justify-between items-center py-4 border-t border-neutral-200/60 text-xs text-neutral-400 gap-4">
        <div>© 2026 EstateFlow Inc. All rights reserved.</div>
        <div className="flex gap-4">
          <a href="#" className="hover:underline">Terms of Service</a>
          <a href="#" className="hover:underline">Privacy Policy</a>
        </div>
      </footer>
    </div>
  )
}
