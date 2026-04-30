import { useRef, useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import ParticleCanvas from "../components/ParticleCanvas"
import { useToast } from "../components/Toast"
import { PROJECT_NAME } from "../constants/project"
import { uploadDocuments } from "../api/upload"
import { createChat } from "../api/chat"

import {
  fetchDocuments,
  deleteDocument,
  processDocuments,
  fetchDocumentStatus
} from "../api/document"

export default function Upload() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const fileInputRef = useRef(null)

  const [files, setFiles] = useState([])
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStatus, setProcessingStatus] = useState("idle")

  // USER INFO
  const user = JSON.parse(localStorage.getItem("user"))
  const firstName = user?.first_name || "User"
  const profileImage = user?.profile_picture
    ? `data:image/*;base64,${user.profile_picture}`
    : null

  /* ---------------- LOAD DOCUMENTS ---------------- */
  const loadDocuments = async () => {
    try {
      const data = await fetchDocuments(user.email)
      setFiles(data)
    } catch {
      showToast("error", "Failed to load documents")
    }
  }

  /* ---------------- LOAD STATUS ---------------- */
  const loadStatus = async () => {
    try {
      const res = await fetchDocumentStatus(user.email)
      setProcessingStatus(res.status)
    } catch {
      console.error("Failed to fetch status")
    }
  }

  /* ---------------- INITIAL LOAD ---------------- */
  useEffect(() => {
    loadDocuments()
    loadStatus()

    // Only poll when status is "processing", stop when ready/error
    const interval = setInterval(() => {
      if (processingStatus === "processing") {
        loadStatus()
      }
    }, 5000) // 🔁 every 5s
    
    return () => clearInterval(interval)
  }, [processingStatus]) // Add processingStatus as dependency

  /* ---------------- HANDLE UPLOAD ---------------- */
  const handleFiles = async (selectedFiles) => {
    if (!selectedFiles.length) return

    try {
      setIsUploading(true)
      setProgress(0)
      showToast("info", "Uploading files...")

      await uploadDocuments(
        selectedFiles,
        user.email,
        (percent) => setProgress(percent)
      )

      await loadDocuments()
      showToast("success", "Files uploaded successfully")
    } catch {
      showToast("error", "Upload failed")
    } finally {
      setIsUploading(false)
    }
  }

  /* ---------------- PROCESS DOCUMENTS ---------------- */
  const handleProcessDocuments = async () => {
    try {
      setIsProcessing(true)
      showToast("info", "Processing started...")
      await processDocuments(user.email )
      setProcessingStatus("processing")
    } catch {
      showToast("error", "Failed to start processing")
    } finally {
      setIsProcessing(false)
    }
  }

  /* ---------------- DELETE ---------------- */
  const handleDelete = async (filename) => {
    try {
      await deleteDocument(user.email, filename )
      setFiles((prev) => prev.filter((f) => f.name !== filename))
      showToast("success", "Document deleted")
    } catch {
      showToast("error", "Delete failed")
    }
  }

// const handleReadyToChat = async () => {
//   try {
//     // Check if we already have a chatId in the current URL (came from chat page)
//     const currentParams = new URLSearchParams(window.location.search);
//     const existingChatId = currentParams.get("chatId");

//     let targetChatId;

//     if (existingChatId) {
//       // Reuse existing chat (don't create new)
//       targetChatId = existingChatId;
//     } else {
//       // No chat → create a new one
//       const res = await createChat(user.email);
//       targetChatId = res.chat_id;
//     }

//     // Go to chat with the correct ID
//     navigate(`/dashboard/chat?chatId=${targetChatId}`);
//   } catch (err) {
//     showToast("error", "Failed to prepare chat");
//   }
// };
  const handleReadyToChat = async () => {
  try {
    // Check if current URL has chatId (came from chat page)
    const currentParams = new URLSearchParams(window.location.search);
    const existingChatId = currentParams.get("chatId");

    let targetChatId;

    if (existingChatId) {
      targetChatId = existingChatId; // Reuse current chat
    } else {
      const res = await createChat(user.email); // Only create if none
      targetChatId = res.chat_id;
    }

    navigate(`/dashboard/chat?chatId=${targetChatId}`);
  } catch (err) {
    showToast("error", "Failed to prepare chat");
  }
};
  /* ---------------- STATUS BADGE ---------------- */
  const StatusBadge = () => {
    const color =
      processingStatus === "ready"
        ? "bg-green-500"
        : processingStatus === "processing"
        ? "bg-yellow-500"
        : "bg-gray-500"

    return (
      <span className={`px-4 py-1 rounded-full text-sm ${color}`}>
        {String(processingStatus).toUpperCase()}
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white relative overflow-hidden">
      <ParticleCanvas />

      {/* NAVBAR */}
      <nav className="sticky top-0 z-20 backdrop-blur bg-[rgba(13,17,23,0.85)]
                      border-b border-cyan-400/10 px-10 py-4 flex justify-between items-center">

        <h1
          onClick={() => navigate("/dashboard")}
          className="cursor-pointer text-xl font-bold
                     bg-gradient-to-r from-cyan-400 to-purple-600
                     bg-clip-text text-transparent">
          {PROJECT_NAME}
        </h1>

        <div className="flex items-center gap-4">
          <StatusBadge />
          <button
    onClick={() => navigate("/dashboard")}
    className="px-4 py-1 rounded-lg border border-cyan-400/50
               text-cyan-400 text-sm
               hover:bg-cyan-400 hover:text-black transition"
  >
    Dashboard
  </button>

          <span className="text-sm text-white/70">
            Welcome, <span className="text-cyan-400">{firstName}</span>
          </span>

          {profileImage ? (
            <img src={profileImage} className="w-9 h-9 rounded-full" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-r from-cyan-400 to-purple-600
                            flex items-center justify-center text-black font-semibold">
              {firstName.charAt(0)}
            </div>
          )}
        </div>
      </nav>

      {/* CONTENT */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold text-center mb-12">
          Upload Your Documents
        </h1>

        {/* UPLOAD */}
        <div
          onClick={() => fileInputRef.current.click()}
          onDrop={(e) => {
            e.preventDefault()
            handleFiles(e.dataTransfer.files)
          }}
          onDragOver={(e) => e.preventDefault()}
          className="border-2 border-dashed border-cyan-400/40 rounded-2xl
                     p-16 text-center cursor-pointer bg-white/5"
        >
          <p>Drop files or click to upload</p>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            hidden
            onChange={(e) => handleFiles(e.target.files)}
          />

          {isUploading && (
            <div className="mt-4 h-2 bg-white/10 rounded">
              <div
                style={{ width: `${progress}%` }}
                className="h-full bg-cyan-400 rounded"
              />
            </div>
          )}
        </div>

        {/* FILE LIST */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {files.map((file) => (
            <div key={file.name}
              className="bg-white/5 border border-cyan-400/20 p-4 rounded-xl flex justify-between">
              <span>{file.name}</span>
              <button onClick={() => handleDelete(file.name)}>🗑️</button>
            </div>
          ))}
        </div>

        {/* ACTIONS */}
        {files.length > 0 && (
          <div className="mt-12 flex justify-center gap-6">
            <button
              onClick={handleProcessDocuments}
              disabled={processingStatus === "processing"}
              className="px-6 py-3 rounded-xl bg-cyan-400 text-black">
              Process Documents
            </button>

            <button
              disabled={processingStatus !== "ready"}
              onClick={handleReadyToChat}
              className={`px-6 py-3 rounded-xl
                ${processingStatus === "ready"
                  ? "bg-green-500"
                  : "bg-gray-500 cursor-not-allowed"}`}>
              Ready to Chat
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
