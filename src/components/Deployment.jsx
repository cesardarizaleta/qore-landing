import React from 'react'

export default function Deployment() {
  return (
    <section className="py-32 bg-surface-container-low">
      <div className="max-w-4xl mx-auto px-8">
        <div className="mb-12 flex items-center gap-6">
          <div className="h-px flex-1 bg-white/5"></div>
          <h2 className="font-headline text-3xl font-bold uppercase tracking-widest text-primary">Deployment</h2>
          <div className="h-px flex-1 bg-white/5"></div>
        </div>
        <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-2xl border border-white/5">
          <div className="bg-surface-container-high px-6 py-3 flex items-center gap-2 border-b border-white/5">
            <div className="w-3 h-3 rounded-full bg-red-500/30"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/30"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/30"></div>
            <span className="ml-4 text-on-surface-variant font-mono text-xs uppercase tracking-tighter">Terminal — zsh</span>
          </div>
          <div className="p-10 font-mono text-lg">
            <div className="mb-6 flex gap-4"><span className="text-primary-dim opacity-50">$</span>
              <span className="text-white">npm install qore-quic</span></div>
            <div className="mb-6 flex gap-4">
              <span className="text-primary-dim opacity-50">$</span>
              <span className="text-white">qore init <span className="text-primary-dim">--template</span> kinetic</span>
            </div>
            <div className="mb-6 flex gap-4">
              <span className="text-primary-dim opacity-50">$</span>
              <span className="text-white">qore serve</span>
            </div>
            <div className="flex gap-4">
              <span className="text-primary-dim opacity-50 animate-pulse">_</span>
              <span className="text-on-surface-variant italic">Waiting for connection on 0.0.0.0:443...</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
