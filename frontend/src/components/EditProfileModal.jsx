import { useState } from "react"
import { updateProfile } from "../api/profile"
import { useToast } from "./Toast"

export default function EditProfileModal({ user, onClose, onUpdated }) {
  const { showToast } = useToast()

  const [firstName, setFirstName] = useState(user.first_name)
  const [lastName, setLastName] = useState(user.last_name)
  const [email, setEmail] = useState(user.email)
  const [image, setImage] = useState(null)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    try {
      setSaving(true)

      const formData = new FormData()
      formData.append("email", user.email)
      formData.append("first_name", firstName)
      formData.append("last_name", lastName)
      if (image) formData.append("profile_picture", image)

      const updated = await updateProfile(formData)
      localStorage.setItem("user", JSON.stringify(updated))
      onUpdated(updated)

      showToast("success", "Profile updated successfully")
      onClose()
    } catch {
      showToast("error", "Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl
                      bg-[#0d1117]
                      border border-cyan-400/20
                      shadow-[0_20px_60px_rgba(0,212,255,0.25)]
                      p-8">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold
                         bg-gradient-to-r from-cyan-400 to-purple-600
                         bg-clip-text text-transparent">
            Edit Profile
          </h3>

          <button
            onClick={onClose}
            className="text-white/50 hover:text-white text-lg"
          >
            ✕
          </button>
        </div>

        {/* FORM */}
        <div className="space-y-4">

          <div>
            <label className="block text-sm text-white/70 mb-1">
              First Name
            </label>
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-4 py-2 rounded-lg
                         bg-white/5 border border-white/10
                         text-white focus:outline-none
                         focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-white/70 mb-1">
              Last Name
            </label>
            <input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full px-4 py-2 rounded-lg
                         bg-white/5 border border-white/10
                         text-white focus:outline-none
                         focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="block text-sm text-white/70 mb-1">
                Email
            </label>
            <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 rounded-lg
                           bg-white/5 border border-white/10
                           text-white focus:outline-none
                           focus:border-cyan-400"
            />  
        
          </div>
          <div>
            <label className="block text-sm text-white/70 mb-1">
              Profile Picture
            </label>

            <label className="flex items-center justify-between px-4 py-3
                              rounded-lg cursor-pointer
                              bg-white/5 border border-white/10
                              hover:border-cyan-400 transition">
              <span className="text-white/50 text-sm">
                {image ? image.name : "Choose image"}
              </span>
              <span className="text-cyan-400 text-sm">Browse</span>

              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setImage(e.target.files[0])}
              />
            </label>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg
                       border border-white/20
                       text-white/70 hover:text-white"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            className={`px-6 py-2 rounded-lg font-semibold transition
              ${saving
                ? "bg-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-cyan-400 to-purple-600 text-black"
              }`}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  )
}
