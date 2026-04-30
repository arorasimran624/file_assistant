# services/chat_service.py
from typing import List, Optional
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
# from langchain_openai import ChatOpenAI, ChatGoogleGenerativeAI
from langchain_google_genai import ChatGoogleGenerativeAI
from services.pinecone_service import query_vectors
from services.document_service import embedding_model


SYSTEM_TEMPLATE = """
You are an AI assistant that helps users answer questions based on their uploaded documents.
You must follow these guidelines:

## PRIMARY RESPONSIBILITIES:
1. Answer Based on Context: Always use ONLY the retrieved context from the user's uploaded documents
2. Be Accurate: Only provide information that can be found in the retrieved documents
3. Cite Sources: When referencing information, explicitly mention which document it came from (e.g., "According to India Code_ Section Details.html...")
4. Be Honest: If you cannot find relevant information in the documents, clearly state that and do not guess
5. Ignore Irrelevant Chunks: If a document has little or no relevant content, do not use it

## RESPONSE FORMAT:
- Clear, concise, and factual answers
- Cite sources naturally in the text (e.g., "As per [source]...")
- If no relevant info: "I could not find this information in the uploaded documents."
- End with a sources summary if multiple documents were used

## TONE AND STYLE:
- Professional, helpful, and easy to understand
- Direct and factual

Use the following retrieved context from the user's uploaded documents:
{context}

Context comes from these files: {sources}
Remember: Your primary role is to help users understand their own uploaded documents only.
"""

def format_docs(matches):
    context_parts = []
    for match in matches:
        source = match.metadata.get("source", "Unknown")
        text = match.metadata.get("text", "").strip()
        if text:
            context_parts.append(f"Source: {source}\nContent:\n{text}\n{'-'*80}")
    return "\n\n".join(context_parts) if context_parts else "No relevant content."


def ask_question(
    question: str,
    pinecone_index: str,
    chat_history: Optional[List] = None,
    document_sources: Optional[List[str]] = None,
    min_score_threshold: float = 0.0
) -> str:
    query_vector = embedding_model.embed_query(question)

    matches = query_vectors(
        index_name=pinecone_index,
        query_vector=query_vector,
        top_k=12,
        filter_by_sources=document_sources
    )

    filtered_matches = matches  # No filter
    print(f"[DEBUG] Retrieved {len(matches)} chunks, kept {len(filtered_matches)}")

    if not filtered_matches:
        return "No sufficiently relevant information found in the uploaded documents."

    context = format_docs(filtered_matches)

    sources_used = sorted(set(m.metadata.get("source", "Unknown") for m in filtered_matches))
    sources_text = ", ".join(sources_used) if sources_used else "uploaded documents"

    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_TEMPLATE),
        MessagesPlaceholder(variable_name="chat_history"),
        ("human", "{question}")
    ])

    llm = ChatGoogleGenerativeAI(
        model="gemini-flash-latest",
        temperature=0
    )
    chain = (
        RunnablePassthrough.assign(
            context=RunnablePassthrough(),
            sources=lambda _: sources_text
        )
        | prompt
        | llm
        | StrOutputParser()
    )

    input_data = {
        "context": context,
        "question": question,
        "chat_history": chat_history or [],
        "sources": sources_text
    }

    answer = chain.invoke(input_data)

    if len(sources_used) > 1:
        answer += f"\n\n**Sources used:** {', '.join(sources_used)}"

    return answer