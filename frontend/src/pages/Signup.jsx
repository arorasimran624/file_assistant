import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import ParticleCanvas from "../components/ParticleCanvas"
import { signupUser } from "../auth"
import { useToast } from "../components/Toast"


export default function Signup() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: ""
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [avatar, setAvatar] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    setAvatar(file)
    const preview = URL.createObjectURL(file)
    setAvatarPreview(preview)
  }

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    }
  }, [avatarPreview])

  const validate = () => {
    const newErrors = {}

    if (!form.firstName) newErrors.firstName = "First name is required"
    if (!form.lastName) newErrors.lastName = "Last name is required"

    if (!form.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Enter a valid email address"
    }

    if (!form.password) {
      newErrors.password = "Password is required"
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password"
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    if (!acceptedTerms) {
      newErrors.terms = "You must accept the terms and conditions"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
  e.preventDefault()
  if (!validate()) return

  setLoading(true)
  showToast("info", "Creating your account...")

  try {
    const formData = new FormData()
    formData.append("first_name", form.firstName)
    formData.append("last_name", form.lastName)
    formData.append("email", form.email)
    formData.append("password", form.password)

    if (avatar) {
      formData.append("profile_picture", avatar)
    }

    await signupUser(formData)

    showToast("success", "Account created successfully 🎉")
    navigate("/dashboard")
  } catch (err) {
    showToast("error", err.message || "Signup failed")
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white relative overflow-hidden">
      <ParticleCanvas />

      <div className="relative z-20 px-4 py-20">
        <h1 className="text-center text-3xl font-bold mb-10
                       bg-gradient-to-r from-white via-cyan-400 to-purple-600
                       bg-clip-text text-transparent">
          SIGN UP
        </h1>

        <div className="w-full max-w-xl mx-auto">
          <div className="bg-white/5 backdrop-blur-xl border border-cyan-400/20 
                          rounded-2xl px-8 md:px-10 pt-10 pb-14 shadow-2xl">

            {/* Avatar */}
            <div className="flex flex-col items-center mb-8">
              <label
                htmlFor="avatar"
                className="w-28 h-28 rounded-full border-2 border-dashed 
                           border-cyan-400/40 flex items-center justify-center 
                           cursor-pointer hover:border-cyan-400 transition overflow-hidden"
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <span className="text-cyan-400 text-3xl">↑</span>
                )}
              </label>

              <input
                id="avatar"
                type="file"
                hidden
                accept="image/*"
                onChange={handleAvatarUpload}
              />

              <p className="text-xs text-white/50 mt-2">
                Upload Profile Picture <span className="italic">(optional)</span>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input label="First Name" name="firstName"
                       value={form.firstName}
                       onChange={handleChange}
                       error={errors.firstName}
                       icon="👤" />

                <Input label="Last Name" name="lastName"
                       value={form.lastName}
                       onChange={handleChange}
                       error={errors.lastName}
                       icon="👤" />
              </div>

              <Input label="Email" name="email"
                     value={form.email}
                     onChange={handleChange}
                     error={errors.email}
                     icon="✉️" />

              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                error={errors.password}
                icon="🔒"
                showToggle
                toggle={() => setShowPassword(!showPassword)}
                visible={showPassword}
              />

              <Input
                label="Confirm Password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
                icon="🔒"
                showToggle
                toggle={() => setShowConfirmPassword(!showConfirmPassword)}
                visible={showConfirmPassword}
              />

              <div>
                <label className="flex items-center gap-2 text-sm text-white/70">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={() => setAcceptedTerms(!acceptedTerms)}
                    className="accent-cyan-400"
                  />
                  I accept the Terms & Conditions
                </label>
                {errors.terms && (
                  <p className="text-red-400 text-xs mt-1">{errors.terms}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-4 rounded-xl font-semibold transition
                ${loading
                  ? "bg-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-cyan-400 to-purple-600 hover:-translate-y-0.5 shadow-[0_0_30px_rgba(0,212,255,0.3)]"
                 }`}
                >
                {loading ? "Creating account..." : "Create Account"}
              </button>

              <p className="text-center text-white/60 text-sm mt-4">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="text-cyan-400 font-semibold hover:text-purple-400"
                >
                  Login
                </button>
              </p>

            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

function Input({ label, icon, error, showToggle, toggle, visible, ...props }) {
  return (
    <div>
      <label className="block text-sm text-white/80 mb-2">{label}</label>

      <div className="relative">
        <input
          {...props}
          className="w-full pl-11 pr-12 py-3 rounded-xl bg-white/5 
                     border border-white/10 text-white 
                     placeholder-white/30 focus:outline-none
                     focus:border-cyan-400 
                     focus:shadow-[0_0_20px_rgba(0,212,255,0.25)]"
        />

        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
          {icon}
        </span>

        {showToggle && (
          <button
            type="button"
            onClick={toggle}
            className="absolute right-4 top-1/2 -translate-y-1/2 
                       text-white/50 hover:text-cyan-400"
          >
            {visible ? "🙈" : "👁️"}
          </button>
        )}
      </div>

      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}
