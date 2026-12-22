
import { ArrowUpRight, Code2 } from 'lucide-react'

function App() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080B0A] px-6">

      {/* Background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[400px] w-[400px] rounded-full bg-emerald-500/10 blur-[120px]"
      />

      {/* Main content */}
      <div className="relative z-10 max-w-4xl text-center">

        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-4 py-2 text-sm text-emerald-400">
          <Code2 size={16} aria-hidden="true" />
          Portfolio V2.0 — In Development
        </div>

        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-gray-400">
          Mohammadu Faris Abdulla
        </p>

        <h1 className="text-5xl font-bold tracking-tight text-white md:text-7xl">
          Building digital
          <span className="block text-emerald-400">
            experiences.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-gray-400 md:text-lg">
          Aspiring Software Engineer and Full-Stack Developer.
          Passionate about modern web technologies, creative
          interfaces and practical software solutions.
        </p>

        <a
          href="https://github.com/abdullahfaris19"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 font-semibold text-black transition-colors hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400"
        >
          Explore GitHub
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>

      </div>
    </main>
  )
}

export default App
