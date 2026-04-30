import { useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import ParticleCanvas from "../components/ParticleCanvas"
import { PROJECT_NAME } from "../constants/project"
import EditProfileModal from "../components/EditProfileModal"
import { createChat } from "../api/chat"

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [showEdit, setShowEdit] = useState(false)
  const handleNewChat = async () => {
  try {
    const res = await createChat(user.email)
    const chatId = res.chat_id
    navigate(`/dashboard/chat?chatId=${chatId}`)
  } catch {
    alert("Failed to create chat")
  }
}

  /* ---------------- LOAD USER ---------------- */
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (!storedUser) {
      navigate("/login")
      return
    }
    setUser(JSON.parse(storedUser))
  }, [navigate])

  if (!user) return null

  const profileImage = user.profile_picture
    ? `data:image/jpeg;base64,${user.profile_picture}`
    : null

  /* ---------------- LOGOUT ---------------- */
  const handleLogout = () => {
    localStorage.clear()
    navigate("/login")
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white relative overflow-hidden">
      <ParticleCanvas />

      {/* ---------------- NAVBAR ---------------- */}
      <nav
        className="sticky top-0 z-20 backdrop-blur
                   bg-[rgba(13,17,23,0.85)]
                   border-b border-cyan-400/10
                   px-10 py-4 flex justify-between items-center"
      >
        <h1
          onClick={() => navigate("/dashboard")}
          className="cursor-pointer text-xl font-bold
                     bg-gradient-to-r from-cyan-400 to-purple-600
                     bg-clip-text text-transparent"
        >
          {PROJECT_NAME}
        </h1>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="text-sm text-white/70">
              Welcome,{" "}
              <span className="text-cyan-400 font-medium">
                {user.first_name}
              </span>
            </span>

            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                onClick={() => setShowEdit(true)}
                className="cursor-pointer w-9 h-9 rounded-full object-cover
                           border border-cyan-400/40"
              />
            ) : (
              <div
                onClick={() => setShowEdit(true)}
                className="cursor-pointer w-9 h-9 rounded-full
                           bg-gradient-to-r from-cyan-400 to-purple-600
                           flex items-center justify-center
                           font-semibold text-black"
              >
                {user.first_name[0].toUpperCase()}
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg border border-cyan-400
                       text-cyan-400 hover:bg-cyan-400
                       hover:text-black transition"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* ---------------- MAIN CONTENT ---------------- */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 py-24 text-center">
        <h2
          className="text-4xl md:text-5xl font-extrabold mb-6
                     bg-gradient-to-r from-white via-cyan-400 to-purple-600
                     bg-clip-text text-transparent"
        >
          Your AI Document Assistant
        </h2>

        <p className="text-white/60 text-lg max-w-2xl mx-auto mb-16">
          Upload documents and ask intelligent questions using AI.
        </p>

        <div className="grid md:grid-cols-2 gap-10">
          <ActionCard
            title="Upload Documents"
            icon="📂"
            desc="Upload PDFs, DOCX, TXT, HTML files"
            onClick={() => navigate("/dashboard/upload")}
          />

          <ActionCard
            title="Chat with Documents"
            icon="💬"
            desc="Ask questions from your uploaded files"
            onClick={handleNewChat}
          />
        </div>
      </div>

      {/* ---------------- EDIT PROFILE MODAL ---------------- */}
      {showEdit && (
        <EditProfileModal
          user={user}
          onClose={() => setShowEdit(false)}
          onUpdated={(updatedUser) => {
            setUser(updatedUser)
            localStorage.setItem("user", JSON.stringify(updatedUser))
            setShowEdit(false)
          }}
        />
      )}
    </div>
  )
}

/* ---------------- ACTION CARD ---------------- */
function ActionCard({ title, desc, icon, onClick }) {
  return (
    <div
      onClick={onClick}
      className="cursor-pointer bg-white/5 border border-cyan-400/20
                 rounded-3xl p-12 text-center min-h-[280px]
                 hover:-translate-y-2 hover:border-cyan-400
                 hover:shadow-[0_20px_60px_rgba(0,212,255,0.25)]
                 transition"
    >
      <div
        className="w-24 h-24 mx-auto mb-8 rounded-2xl
                   bg-gradient-to-r from-cyan-400 to-purple-600
                   flex items-center justify-center text-4xl"
      >
        {icon}
      </div>

      <h3 className="text-2xl font-semibold mb-4">{title}</h3>
      <p className="text-white/60 text-base">{desc}</p>
    </div>
  )
}
