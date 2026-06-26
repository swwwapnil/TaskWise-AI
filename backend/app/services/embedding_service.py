import chromadb
from sentence_transformers import SentenceTransformer

#Load the sentence transformer model used to convert txt into embeddings  and this model is lightweight and work well for semantic search.
model = SentenceTransformer("all-MiniLM-L6-v2")


#ChromaDB works like a storage table for all documnetss and chunks and embeddingss.
client = chromadb.PersistentClient(path="./chroma_db")

collection = client.get_or_create_collection(
    name="documents"
)


def split_text(text: str):
    text = text.replace("\n", " ")

    sentences = text.split(".")
    chunks = []

    for sentence in sentences:
        sentence = sentence.strip()

        if sentence:
            chunks.append(sentence + ".")

    return chunks


def add_document_to_vector_db(document_id: int, text: str):
    chunks = split_text(text)

    for index, chunk in enumerate(chunks):
        embedding = model.encode(chunk).tolist()

        collection.upsert(
            ids=[f"doc_{document_id}_chunk_{index}"],
            embeddings=[embedding],
            documents=[chunk],
            metadatas=[
                {
                    "document_id": document_id,
                    "chunk_index": index
                }
            ]
        )


def search_documents(query: str, n_results: int = 1):
    query_embedding = model.encode(query).tolist()

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results
    )

    return results