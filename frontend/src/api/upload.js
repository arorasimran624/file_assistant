import axios from "axios"

const API_BASE = "http://127.0.0.1:8000"

export const uploadDocuments = async (files, email, onProgress) => {
  const formData = new FormData()

  Array.from(files).forEach((file) => {
    formData.append("files", file)
  })

  await axios.post(`${API_BASE}/upload`, formData, {
    params: { email },
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (onProgress) {
        const percent = Math.round((e.loaded * 100) / e.total)
        onProgress(percent)
      }
    }
  })
}