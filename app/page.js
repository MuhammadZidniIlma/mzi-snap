'use client'

import { useState } from 'react'

export default function Home() {
  const [url, setUrl] = useState('')
  const [media, setMedia] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMedia(null)
    setLoading(true)

    try {
      const res = await fetch('/api/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal mengambil media')
      setMedia(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    // Background Gradient memenuhi layar
    <div className="min-h-screen bg-linear-to-br from-gray-900 via-purple-900 to-black font-sans text-white pb-20">
      
      {/* HEADER / NAVBAR */}
      <nav className="flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
        <div className="text-2xl font-bold tracking-tighter flex items-center gap-2">
          <div className="bg-linear-to-tr from-pink-500 to-yellow-500 p-1.5 rounded-lg">
             <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          </div>
          MZI SNAP
        </div>        
      </nav>

      {/* MAIN CONTENT */}
      <main className="max-w-4xl mx-auto px-4 pt-16 text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight bg-clip-text text-transparent bg-linear-to-r from-white to-gray-400">
          Unduh Konten Instagram <br/> Secara Instan
        </h1>
        <p className="text-gray-400 text-lg mb-10">
          Tempel link foto, video, atau reels untuk memulai.
        </p>

        {/* FORM INPUT */}
        <form onSubmit={handleSubmit} className="relative max-w-2xl mx-auto mb-12">
          <div className="relative flex items-center">
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="Tempel URL Instagram di sini..."
              required
              className="w-full bg-gray-800/50 backdrop-blur-md px-6 py-5 pr-40 rounded-2xl border border-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            />
            <button
              disabled={loading}
              className={`absolute right-2 px-8 py-3.5 rounded-xl font-bold transition-all shadow-lg
                ${loading ? 'bg-gray-600' : 'bg-blue-600 hover:bg-blue-500 active:scale-95 text-white'}`}
            >
              {loading ? 'Proses...' : 'Download'}
            </button>
          </div>
          
          <div className="flex justify-center gap-6 mt-6 text-xs text-gray-500 uppercase tracking-widest font-semibold">
            <span className="flex items-center gap-1">🛡️ Aman</span>
            <span className="flex items-center gap-1">💎 Gratis</span>
            <span className="flex items-center gap-1">🔓 Tanpa Login</span>
          </div>
        </form>

        {error && (
          <div className="mb-8 p-4 bg-red-900/30 border border-red-500/50 text-red-200 rounded-xl inline-block">
            {error}
          </div>
        )}

        {/* RESULT AREA (Melayang di atas gradient) */}
        {media && (
          <div className="animate-in fade-in slide-in-from-bottom-10 duration-700">
            <div className="bg-gray-800/40 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl overflow-hidden text-left">
              <h3 className="text-gray-400 uppercase text-xs font-black tracking-[0.2em] mb-6">Result Area</h3>
              
              <div className="flex flex-col md:flex-row gap-8 items-center">
                {/* Preview Thumbnail */}
                <div className="w-full md:w-1/3 rounded-2xl overflow-hidden shadow-2xl aspect-square bg-gray-900 flex items-center justify-center">
                   {media.url && (
                      media.type === 'video' ? (
                        <video src={`/api/proxy?url=${encodeURIComponent(media.url)}`} className="w-full h-full object-cover" controls />
                      ) : (
                        <img src={`/api/proxy?url=${encodeURIComponent(media.url)}`} className="w-full h-full object-cover" alt="Result" />
                      )
                   )}
                </div>

                {/* Info & Action */}
                <div className="w-full md:w-2/3 space-y-6">
                  <div>
                    <label className="text-xs text-gray-500 font-bold block mb-2 uppercase tracking-wider">Pilih Kualitas</label>
                    <div className="flex gap-2">
                        <button className="flex-1 bg-gray-700/50 border border-gray-600 py-3 rounded-lg text-sm font-semibold hover:bg-gray-600 transition">HD (1080p) ▼</button>
                        <button className="px-6 bg-gray-700/50 border border-gray-600 py-3 rounded-lg text-sm font-semibold opacity-50 cursor-not-allowed">SD (720p)</button>
                    </div>
                  </div>

                  <a
                    href={`/api/download?url=${encodeURIComponent(media.url || '')}&name=${media.name || 'ig-content'}`}
                    className="block w-full text-center bg-linear-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 py-4 rounded-xl font-bold text-lg shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all"
                  >
                    Simpan ke Perangkat
                  </a>
                </div>
              </div>

              {/* Multiple Items (Carousel) */}
              {media.items && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-white/5">
                  {media.items.map((m, i) => (
                    <div key={i} className="group relative">
                        <img src={m.url} className="rounded-lg aspect-square object-cover opacity-60 group-hover:opacity-100 transition" alt="" />
                        <a href={`/api/download?url=${encodeURIComponent(m.url)}`} className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40 transition rounded-lg text-xs font-bold">
                           Download
                        </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-20 text-center text-gray-500 text-xs tracking-widest uppercase absolute bottom-6 w-full">
        © 2025 MZI Snap • Powered by Next.js
      </footer>
    </div>
  )
}