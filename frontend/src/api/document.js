import axios from "axios"

const API_BASE = "http://127.0.0.1:8000"

/* ---------------- FETCH DOCUMENTS ---------------- */
export const fetchDocuments = async (email) => {
  const res = await axios.get(`${API_BASE}/documents/list`, {
    params: { email }
  })
  return res.data
}

/* ---------------- DELETE DOCUMENT ---------------- */
export const deleteDocument = async (email, filename) => {
  await axios.delete(`${API_BASE}/documents/delete`, {
    params: {
      email,
      filename
    }
  })
}

/* ---------------- PROCESS DOCUMENTS ---------------- */
export const processDocuments = async (email) => {
  await axios.post(`${API_BASE}/documents/process`, null, {
    params: {
      email
    }
  })
}

/* ---------------- FETCH STATUS ---------------- */
export const fetchDocumentStatus = async (email) => {
  const res = await axios.get(`${API_BASE}/documents/status`, {
    params: { email }
  })
  return res.data
}
