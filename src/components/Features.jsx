import React from 'react'

export default function Features() {
  return (
    <section className="py-32 px-8 max-w-[1440px] mx-auto">
      <div className="flex flex-col md:flex-row items-end justify-between mb-24 gap-8">
        <div className="max-w-2xl">
          <h2 className="font-headline text-5xl md:text-7xl font-bold tracking-tight mb-8">ENGINEERED FOR <br /><span className="text-primary italic">VELOCITY</span></h2>
          <p className="text-on-surface-variant text-lg">We didn't just build a library. We rewrote the rules of the network layer for modern JavaScript applications.</p>
        </div>
        <div className="text-right">
          <span className="text-primary font-mono text-sm uppercase tracking-widest block mb-2">Capabilities</span>
          <div className="h-px w-32 bg-primary ml-auto"></div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-8 group relative bg-surface-container rounded-xl overflow-hidden p-12 transition-all hover:bg-surface-container-high shadow-[inset_0_1px_rgba(255,255,255,0.05)]">
          <div className="flex flex-col h-full justify-between relative z-10">
            <div>
              <span className="material-symbols-outlined text-primary text-5xl mb-8" data-weight="fill">route</span>
              <h3 className="font-headline text-4xl font-bold mb-4">Express-style Routing</h3>
              <p className="text-on-surface-variant text-lg max-w-md">Familiar middleware patterns with a high-performance engine that outperforms standard Express by 400%.</p>
            </div>
            <div className="mt-12 flex gap-4">
              <span className="px-3 py-1 bg-surface-container-low rounded-lg text-xs font-mono text-primary">MIDDLEWARE</span>
              <span className="px-3 py-1 bg-surface-container-low rounded-lg text-xs font-mono text-primary">ASYNC/AWAIT</span>
            </div>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:opacity-20 transition-opacity" data-alt="close-up abstract visualization of network routing nodes as glowing blue spheres connected by thin light strands">
            <img alt="Routing" className="w-96 h-96 object-cover rounded-full translate-x-1/4 translate-y-1/4 blur-2xl" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjRuIzsPbOb_O2MZTxsYmWMRLz6KsI5JmXpyKqQI_Q8qD8zxrhthyd9z08UVl4DWJ6aQ8b5yVVGobIXQjtLpjcz6qwbY-B-eG34ffdcXrrbtLSqMRsc_Pc3UofuxhGS7Tiio3aF2AE3wCTuvERJa3WuWbfAkWbU3gxq6WwnxTm0TgxdDLsCXzzkH4Juc8agay8hZNhY9NBjdoujbB3EFP81_wv6yUDgwZuXjfGa_AAq-phMhYtnSUTruTYwwKBu0R6L91MEIDQJ-6_" />
          </div>
        </div>
        <div className="md:col-span-4 bg-surface-container rounded-xl p-8 transition-all hover:bg-surface-container-high shadow-[inset_0_1px_rgba(255,255,255,0.05)] flex flex-col justify-between">
          <span className="material-symbols-outlined text-primary text-4xl" data-weight="fill">bolt</span>
          <div>
            <h3 className="font-headline text-2xl font-bold mb-3">Native QUIC</h3>
            <p className="text-on-surface-variant">Built on the IETF standards, providing Multiplexed connections with zero head-of-line blocking.</p>
          </div>
        </div>
        <div className="md:col-span-4 bg-surface-container rounded-xl p-8 transition-all hover:bg-surface-container-high shadow-[inset_0_1px_rgba(255,255,255,0.05)] flex flex-col justify-between">
          <span className="material-symbols-outlined text-primary text-4xl" data-weight="fill">lock</span>
          <div>
            <h3 className="font-headline text-2xl font-bold mb-3">Built-in TLS 1.3</h3>
            <p className="text-on-surface-variant">Security is not an afterthought. Rust-powered encryption handles handshakes at lightning speed.</p>
          </div>
        </div>
        <div className="md:col-span-4 bg-surface-container rounded-xl p-8 transition-all hover:bg-surface-container-high shadow-[inset_0_1px_rgba(255,255,255,0.05)] flex flex-col justify-between">
          <span className="material-symbols-outlined text-primary text-4xl" data-weight="fill">memory</span>
          <div>
            <h3 className="font-headline text-2xl font-bold mb-3">Rust Core</h3>
            <p className="text-on-surface-variant">The performance of low-level systems programming with the productivity of JavaScript.</p>
          </div>
        </div>
        <div className="md:col-span-4 bg-surface-container rounded-xl p-8 transition-all hover:bg-surface-container-high shadow-[inset_0_1px_rgba(255,255,255,0.05)] flex flex-col justify-between">
          <span className="material-symbols-outlined text-primary text-4xl" data-weight="fill">integration_instructions</span>
          <div>
            <h3 className="font-headline text-2xl font-bold mb-3">Simple API</h3>
            <p className="text-on-surface-variant">Drop-in replacement for native http/https modules. Migrating has never been easier.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
