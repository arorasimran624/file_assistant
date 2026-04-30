import { useState } from "react"
import { useNavigate } from "react-router-dom"
import ParticleCanvas from "../components/ParticleCanvas"
import { useToast } from "../components/Toast"
import { loginUser } from "../auth"

export default function Login() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}

    if (!email) e.email = "Email is required"
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Invalid email"

    if (!password) e.password = "Password is required"
    else if (password.length < 6) e.password = "Min 6 characters"

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    try {
      const res = await loginUser(email, password)

      /**
       * BACKEND RESPONSE FORMAT:
       * {
       *   message: "Login successful",
       *   user: {
       *     id,
       *     first_name,
       *     last_name,
       *     email,
       *     profile_picture
       *   }
       * }
       */

      const user = res.user

      // ✅ STORE FULL USER OBJECT
      localStorage.setItem("user", JSON.stringify(user))
      localStorage.setItem("isAuthenticated", "true")

      showToast("success", "Login successful")
      navigate("/dashboard")
    } catch (err) {
      showToast("error", err.message || "Invalid credentials")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] text-white relative overflow-hidden">
      <ParticleCanvas />

      <div className="relative z-10 w-full max-w-md px-5">
        <h1
          className="text-3xl font-bold text-center mb-4
                     bg-gradient-to-r from-cyan-400 to-purple-600
                     bg-clip-text text-transparent tracking-wide"
        >
          LOGIN
        </h1>

        <div
          className="bg-white/5 backdrop-blur-xl border border-cyan-400/20 
                     rounded-2xl px-10 py-12 shadow-2xl"
        >
          <h2
            className="text-2xl font-semibold text-center 
                       bg-gradient-to-r from-white to-cyan-400 
                       bg-clip-text text-transparent"
          >
            Welcome Back
          </h2>

          <p className="text-center text-white/60 text-sm mt-2 mb-8">
            Login to access your intelligent document assistant
          </p>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email */}
            <div>
              <label className="block text-sm text-white/80 mb-2">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 
                             border border-white/10 text-white 
                             placeholder-white/30 focus:outline-none
                             focus:border-cyan-400"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
                  ✉️
                </span>
              </div>
              {errors.email && (
                <p className="text-red-400 text-xs mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-white/80 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-12 py-3 rounded-xl bg-white/5 
                             border border-white/10 text-white 
                             placeholder-white/30 focus:outline-none
                             focus:border-cyan-400"
                />

                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
                  🔒
                </span>

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 
                             text-white/50 hover:text-cyan-400"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>

              {errors.password && (
                <p className="text-red-400 text-xs mt-1">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-xl font-semibold
                         bg-gradient-to-r from-cyan-400 to-purple-600
                         shadow-[0_0_30px_rgba(0,212,255,0.3)]
                         hover:-translate-y-0.5 transition"
            >
              Login
            </button>

            <p className="text-center text-white/60 text-sm mt-6">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="text-cyan-400 font-semibold hover:text-purple-400"
              >
                Sign up
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
