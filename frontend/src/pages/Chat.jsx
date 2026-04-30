import { useEffect, useRef, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import ParticleCanvas from "../components/ParticleCanvas"
import { useToast } from "../components/Toast"
import { askQuestion, fetchChatHistory, createChat, fetchChatList, deleteChat } from "../api/chat"

export default function Chat() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [params] = useSearchParams()
  const chatId = params.get("chatId")
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const [chatList, setChatList] = useState([])

  const user = JSON.parse(localStorage.getItem("user"))
  const firstName = user?.first_name || "User"
  const profileImage = user?.profile_picture
    ? `data:image/*;base64,${user.profile_picture}`
    : null

  // Create new chat
  const handleNewChat = async () => {
    try {
      const res = await createChat(user.email)
      const newChatId = res.chat_id

      const updatedList = await fetchChatList(user.email)
      setChatList(updatedList)

      navigate(`/dashboard/chat?chatId=${newChatId}`)
    } catch {
      showToast("error", "Failed to create new chat")
    }
  }

  // Delete chat – INSTANT (no popup)
  const handleDeleteChat = async (chatIdToDelete) => {
    try {
      await deleteChat(chatIdToDelete, user.email)
      showToast("success", "Chat deleted")

      const updatedList = await fetchChatList(user.email)
      setChatList(updatedList)

      if (String(chatIdToDelete) === String(chatId)) {
        navigate("/dashboard")
      }
    } catch (err) {
      showToast("error", "Failed to delete chat")
    }
  }

  // Send message + refresh list (title update)
  const sendMessage = async () => {
    if (!message.trim() || !chatId) return

    const userMsg = { role: "user", content: message }
    setMessages((prev) => [...prev, userMsg])
    setMessage("")
    setLoading(true)

    try {
      const res = await askQuestion(user.email, chatId, userMsg.content)

      const aiMsg = { role: "ai", content: res.answer };
      setMessages((prev) => [...prev, aiMsg])

      // Refresh list after send – this shows auto-updated title
      const updatedList = await fetchChatList(user.email)
      setChatList(prev =>
  prev.map(c =>
    c.id === Number(chatId) ? { ...c, title: res.updated_title || c.title } : c
  ))
    } catch {
      showToast("error", "Failed to get AI response")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.email) {
      fetchChatList(user.email).then(setChatList).catch(() => {})
    }
  }, [user?.email])

  useEffect(() => {
    if (chatId === null) {
      navigate("/dashboard")
    }
  }, [chatId, navigate])

  useEffect(() => {
    if (!chatId) return
    fetchChatHistory(chatId)
      .then(setMessages)
      .catch(() => showToast("error", "Failed to load chat history"))
  }, [chatId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])

  return (
    <div className="h-screen flex bg-[#0a0a0f] text-white">
      <aside className="relative z-20 w-72 shrink-0 bg-[rgba(13,17,23,0.95)] border-r border-cyan-400/10 flex flex-col">
        <div className="p-5 border-b border-white/10">
          <h2
            onClick={() => navigate("/dashboard")}
            className="cursor-pointer text-lg font-bold bg-gradient-to-r from-cyan-400 to-purple-600 bg-clip-text text-transparent"
          >
            AI-Based Smart File Assistant
          </h2>

          <button
            onClick={handleNewChat}
            className="mt-4 w-full py-2 rounded-lg bg-gradient-to-r from-cyan-400 to-purple-600 font-semibold"
          >
            + New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 text-sm">
          {chatList.length === 0 && (
            <div className="text-white/40 text-center mt-6">No chats yet</div>
          )}

          {chatList.map((c) => (
            <div
              key={c.id}
              onClick={() => navigate(`/dashboard/chat?chatId=${c.id}`)}
              className={`cursor-pointer p-3 rounded-lg mb-2 transition flex justify-between items-center
                ${String(chatId) === String(c.id)
                  ? "bg-cyan-400/20 border border-cyan-400/50 text-cyan-300"
                  : "text-white/60 hover:bg-white/5 hover:text-white"}`}
            >
              <span className="truncate flex-1">{c.title || "New Chat"}</span>

              {/* Instant delete – no popup */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteChat(c.id);
                }}
                className="ml-2 text-red-400 hover:text-red-600 text-sm"
                title="Delete chat"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-white/10 flex items-center gap-3">
          {profileImage ? (
            <img src={profileImage} alt="Profile" className="w-9 h-9 rounded-full object-cover border border-cyan-400/40" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-r from-cyan-400 to-purple-600 flex items-center justify-center font-semibold text-black">
              {firstName.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-sm text-white/70">{firstName}</span>
        </div>
      </aside>

      <main className="flex-1 relative flex flex-col overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <ParticleCanvas />
        </div>

        <div className="relative z-10 p-5 backdrop-blur bg-[rgba(13,17,23,0.8)] border-b border-cyan-400/10 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold">Chat with your documents</h3>
            <p className="text-sm text-white/50">Answers are generated only from uploaded files</p>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="px-4 py-2 rounded-lg border border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black transition"
          >
            ← Dashboard
          </button>
        </div>

        <div className="relative z-10 flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center text-white/50">
              <h3 className="text-xl mb-2">Start asking questions</h3>
              <p>AI will answer based on your uploaded documents</p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className={`max-w-3xl ${msg.role === "user" ? "ml-auto" : ""}`}>
              <div
                className={`p-4 rounded-xl inline-block ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-cyan-400 to-purple-600 text-black"
                    : "bg-white/5 border border-cyan-400/20"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="bg-white/5 p-4 rounded-xl w-fit border border-cyan-400/20">
              Thinking...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="relative z-10 p-5 backdrop-blur bg-[rgba(13,17,23,0.8)] border-t border-cyan-400/10">
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <button
              onClick={() => navigate("/dashboard/upload")}
              className="w-10 h-10 flex items-center justify-center rounded-lg border border-cyan-400/30 hover:bg-cyan-400/10"
              title="Upload documents"
            >
              📎
            </button>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={1}
              placeholder="Ask anything about your documents..."
              className="flex-1 resize-none p-4 rounded-xl bg-white/5 border border-cyan-400/30 text-white focus:outline-none focus:border-cyan-400"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  sendMessage()
                }
              }}
            />

            <button
              onClick={sendMessage}
              disabled={!message.trim() || loading}
              className="w-10 h-10 rounded-lg bg-gradient-to-r from-cyan-400 to-purple-600 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ➤
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}