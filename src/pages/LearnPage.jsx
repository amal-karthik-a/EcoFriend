import { Zap, Server, Globe2, Cpu } from 'lucide-react';

export default function LearnPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-700 pb-12">
      
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-extrabold tracking-tight eco-gradient-text">Why Sustainable Coding Matters</h1>
        <p className="text-lg text-[var(--color-eco-muted)] max-w-2xl mx-auto">
          The internet consumes vast amounts of electricity. As frontend developers, the code we ship directly impacts global carbon emissions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-8 space-y-4 hover:-translate-y-1 transition-transform">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-6">
            <Server className="w-6 h-6 text-blue-400" />
          </div>
          <h3 className="text-xl font-bold">Data Transfer Impacts Energy</h3>
          <p className="text-slate-400 leading-relaxed text-sm">
            Every kilobyte of data transferred from a server to a user's browser requires electricity. 
            Networking equipment, fiber optics, and mobile towers all consume power to deliver your JavaScript 
            bundles and images. Reducing payload sizes directly reduces energy usage.
          </p>
        </div>

        <div className="glass-panel p-8 space-y-4 hover:-translate-y-1 transition-transform border-emerald-500/20">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center mb-6">
            <Cpu className="w-6 h-6 text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold">Client-Side Processing (CPU)</h3>
          <p className="text-slate-400 leading-relaxed text-sm">
            Downloading 1MB of JavaScript is much worse than downloading 1MB of an image. 
            The browser must parse, compile, and execute JS, which heavily taxes the user's CPU, 
            draining mobile batteries faster and shortening the lifespan of hardware.
          </p>
        </div>
      </div>

      <div className="glass-panel p-8 md:p-12 mt-8">
        <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
          <Zap className="w-8 h-8 text-[var(--color-eco-neon)]" />
          Best Practices in React & Vite
        </h2>
        
        <div className="space-y-8">
          <div className="pl-6 border-l-2 border-teal-500/30">
            <h4 className="text-lg font-bold text-white mb-2">1. Dynamic Imports (Code Splitting)</h4>
            <p className="text-sm text-slate-400 mb-4">Don't load the entire app up front. Use React.lazy() to load routes only when the user navigates to them.</p>
            <code className="block bg-slate-900 px-4 py-3 rounded-lg text-sm font-mono text-teal-300 border border-slate-700">
              const Dashboard = React.lazy(() =&gt; import('./Dashboard'));
            </code>
          </div>

          <div className="pl-6 border-l-2 border-teal-500/30">
            <h4 className="text-lg font-bold text-white mb-2">2. Modern Image Formats</h4>
            <p className="text-sm text-slate-400 mb-4">Serve images in WebP or AVIF format. They are substantially smaller than PNGs and JPEGs without visible quality loss. Standardize this in your bundler.</p>
          </div>

          <div className="pl-6 border-l-2 border-teal-500/30">
            <h4 className="text-lg font-bold text-white mb-2">3. Aggressive Dependency Management</h4>
            <p className="text-sm text-slate-400 mb-4">Avoid huge libraries like moment.js or lodash if you only need one utility function. Opt for native APIs (Intl, Array methods) or modular imports.</p>
          </div>
        </div>
      </div>

      <div className="text-center pt-8 border-t border-white/10">
        <Globe2 className="w-10 h-10 text-slate-600 mx-auto mb-4" />
        <p className="text-slate-400 italic">"The greenest line of code is the one you never write."</p>
      </div>
      
    </div>
  );
}
