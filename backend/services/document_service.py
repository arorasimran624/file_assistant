from pathlib import Path
from langchain_community.document_loaders import (
    PyPDFLoader,
    Docx2txtLoader,
    UnstructuredHTMLLoader,
    TextLoader,
)
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings

embedding_model = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

CHUNK_SIZE = 2000
CHUNK_OVERLAP = 200


def load_documents_from_folder(folder: Path):
    docs = []

    for file in folder.iterdir():
        if not file.is_file():
            continue

        ext = file.suffix.lower()
        print(f"Loading: {file.name}")

        if ext == ".pdf":
            loader = PyPDFLoader(str(file))
        elif ext == ".docx":
            loader = Docx2txtLoader(str(file))
        elif ext in [".html", ".htm"]:
            loader = UnstructuredHTMLLoader(str(file))
            loaded = loader.load()
    
    # DEBUG: See what was actually extracted
            print(f"\n=== HTML DEBUG: {file.name} ===")
            if loaded:
                text = loaded[0].page_content.strip()
                print(f"Extracted {len(text)} characters")
                print("First 300 chars:", text[:300])
                print("Last 200 chars:", text[-200:])
            else:
                print("WARNING: ZERO content extracted!")
                print("==========================\n")
    
            for d in loaded:
                d.metadata["source"] = file.name
                docs.extend(loaded)
        elif ext == ".txt":
            loader = TextLoader(str(file), encoding="utf-8")
        else:
            continue

        loaded = loader.load()
        for d in loaded:
            d.metadata["source"] = file.name

        docs.extend(loaded)

    return docs


def chunk_documents(docs):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP
    )
    return splitter.split_documents(docs)


def embed_chunks(chunks, user_id: int):
    vectors = []

    for i, chunk in enumerate(chunks):
        vectors.append({
            "id": f"user-{user_id}-chunk-{i}",
            "values": embedding_model.embed_query(chunk.page_content),
            "metadata": {
                "text": chunk.page_content,
                "source": chunk.metadata.get("source"),
                "user_id": user_id
            }
        })

    return vectors
