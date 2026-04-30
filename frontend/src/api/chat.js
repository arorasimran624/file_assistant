// src/api/chat.js
import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";

// Create new chat
export const createChat = async (email) => {
  const res = await axios.post(`${API_BASE}/chat/create`, null, {
    params: { email }
  });
  return res.data; // { chat_id, title }
};

// Delete chat (instant)
export const deleteChat = async (chatId, email) => {
  await axios.delete(`${API_BASE}/chat/${chatId}`, {
    params: { email }
  });
};

// Fetch chat list
export const fetchChatList = async (email) => {
  const res = await axios.get(`${API_BASE}/chat/list`, {
    params: { email }
  });
  return res.data; // [{ id, title }, ...]
};

// Fetch chat history
export const fetchChatHistory = async (chatId) => {
  const res = await axios.get(`${API_BASE}/chat/history`, {
    params: { chat_id: chatId }
  });
  return res.data;
};

// Ask question
export const askQuestion = async (email, chatId, question) => {
  const res = await axios.post(`${API_BASE}/chat/ask`, null, {
    params: { email, chat_id: chatId, question }
  });
  return res.data; // { answer }
};