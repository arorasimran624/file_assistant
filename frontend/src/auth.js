const API_BASE = "http://127.0.0.1:8000"

// Save login state in one place
function setAuth(data) {
  localStorage.setItem("isAuthenticated", "true")
  localStorage.setItem("userId", data.user_id)
  localStorage.setItem("userEmail", data.email)
}

export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || "Login failed")
  }

  const data = await response.json()
  setAuth(data)
  return data
}

export async function signupUser(formData) {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: "POST",
    body: formData,
  })

  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.detail || "Signup failed")
  }

  const data = await res.json()
  setAuth(data)
  return data
}

export function logoutUser() {
  localStorage.removeItem("isAuthenticated")
  localStorage.removeItem("userId")
  localStorage.removeItem("userEmail")
}
