from langchain_community.chat_message_histories import SQLChatMessageHistory

def get_chat_history(session_id: str):
    return SQLChatMessageHistory(
        session_id=session_id,
        connection_string="sqlite:///chat_history.sqlite"
    )