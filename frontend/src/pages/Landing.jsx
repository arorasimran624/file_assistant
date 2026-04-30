import ParticleCanvas from "../components/ParticleCanvas"
import { useNavigate } from "react-router-dom"
import { PROJECT_NAME } from "../constants/project"

export default function Landing() {
  const navigate = useNavigate()

  const scrollToFeatures = () => {
    const section = document.getElementById("features")
    section?.scrollIntoView({ behavior: "smooth" })
  }

  // ✅ NEW: scroll to About section
  const scrollToAbout = () => {
    const section = document.getElementById("about")
    section?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div className="bg-[#0a0a0f] text-white overflow-x-hidden relative">

      {/* 🔥 GLOBAL BACKGROUND ANIMATION */}
      <ParticleCanvas />

      {/* Navbar */}
      <nav className="fixed top-0 w-full px-12 py-5 flex justify-between items-center 
                      backdrop-blur bg-[rgba(10,10,15,0.7)] border-b border-white/10 z-50">

        <h1 className="text-sm md:text-base font-semibold text-white/90 max-w-2xl leading-snug">
          {PROJECT_NAME}
        </h1>

        <div className="flex gap-8 text-sm text-white/80">
          <button onClick={scrollToFeatures} className="hover:text-cyan-400">
            Features
          </button>
          <button onClick={scrollToAbout} className="hover:text-cyan-400">
            About
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col justify-center items-center text-center relative px-5">
        <div className="relative z-10 max-w-4xl">
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight 
                         bg-gradient-to-r from-white via-cyan-400 to-purple-600 
                         bg-clip-text text-transparent">
            Ask Your Documents.<br />Get Intelligent Answers.
          </h1>

          <p className="mt-6 text-lg text-white/70">
            Upload multiple PDFs and instantly receive context-aware answers powered by AI.
          </p>

          <div className="mt-10 flex flex-col md:flex-row gap-5 justify-center">
            <button
              onClick={() => navigate("/login")}
              className="px-10 py-4 rounded-xl font-semibold 
                         bg-gradient-to-r from-cyan-400 to-purple-600 
                         shadow-[0_0_30px_rgba(0,212,255,0.4)]
                         hover:translate-y-[-2px] transition">
              Get Started
            </button>

            <button
              onClick={() => navigate("/login")}
              className="px-10 py-4 rounded-xl font-semibold 
                         border-2 border-cyan-400/50 hover:border-cyan-400">
              Login
            </button>
          </div>
        </div>

        {/* ↓ Scroll Arrow */}
        <div
          onClick={scrollToFeatures}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 
                     text-cyan-400 text-3xl cursor-pointer animate-bounce
                     hover:scale-125 transition z-10"
        >
          ↓
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="min-h-screen px-10 py-32 relative z-10">
        <h2
          className="text-5xl md:text-7xl font-extrabold leading-tight 
                     text-center
                     bg-gradient-to-r from-white via-cyan-400 to-purple-600 
                     bg-clip-text text-transparent">
          Intelligent Document Processing
        </h2>

        <div className="grid md:grid-cols-3 gap-10 max-w-7xl mx-auto mt-20">
          {[
            {
              title: "AI-Powered Contextual Search",
              desc: "Understands your questions semantically and retrieves relevant answers."
            },
            {
              title: "Multi-PDF Upload",
              desc: "Upload and process multiple PDFs simultaneously."
            },
            {
              title: "Fast & Secure",
              desc: "Lightning-fast responses with enterprise-grade security."
            }
          ].map((f, i) => (
            <div
              key={i}
              className="bg-white/5 backdrop-blur-xl border border-white/10 
                         rounded-2xl p-10 transition hover:-translate-y-2
                         hover:shadow-[0_20px_60px_rgba(0,212,255,0.2)]"
            >
              <h3 className="text-xl font-semibold mb-4 text-white">
                {f.title}
              </h3>
              <p className="text-white/70 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ✅ NEW About Section */}
      <section
        id="about"
        className="min-h-screen px-10 py-32 relative z-10 flex items-center justify-center"
      >
        <div className="max-w-5xl text-center">
          <h2
            className="text-5xl md:text-7xl font-extrabold mb-10
                       bg-gradient-to-r from-white via-cyan-400 to-purple-600
                       bg-clip-text text-transparent"
          >
            About the Project
          </h2>

          <p className="text-lg md:text-xl text-white/70 leading-relaxed">
            {PROJECT_NAME} is an AI-powered smart file assistant designed to simplify
            information retrieval from multiple documents. Instead of manually searching
            through lengthy PDFs, users can upload their files and ask natural language
            questions to receive accurate, context-aware answers instantly.
            By combining modern NLP techniques, vector databases, and large language models,
            the system enhances productivity for students, researchers, and professionals
            by making document understanding faster, smarter, and more efficient.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-10 text-center text-white/40 border-t border-white/10">
        <div className="flex justify-center gap-8 mb-4 text-sm">
          <span className="hover:text-cyan-400 cursor-pointer">Privacy Policy</span>
          <span className="hover:text-cyan-400 cursor-pointer">Terms of Service</span>
          <span className="hover:text-cyan-400 cursor-pointer">Contact</span>
          <span className="hover:text-cyan-400 cursor-pointer">Documentation</span>
        </div>
        <p className="text-xs">
          © 2025 {PROJECT_NAME}. All rights reserved.
        </p>
      </footer>

    </div>
  )
}
