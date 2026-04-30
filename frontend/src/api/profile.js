import axios from "axios"

const API_BASE = "http://127.0.0.1:8000"

export const updateProfile = async (formData) => {
  const res = await axios.put(`${API_BASE}/profile/update`, formData)
  return res.data
}
