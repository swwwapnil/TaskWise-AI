import os
from uuid import uuid5, NAMESPACE_URL
from pathlib import Path
from dotenv import load_dotenv
from qdrant_client import QdrantClient, models

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

client = QdrantClient(
    url=os.environ["QDRANT_URL"],
    api_key=os.environ["QDRANT_API_KEY"],
    cloud_inference=True
)

MODEL = "sentence-transformers/all-minilm-l6-v2"
COLLECTION = "documents"


def create_collection():
    if not client.collection_exists(COLLECTION):
        client.create_collection(
            collection_name=COLLECTION,
            vectors_config=models.VectorParams(
                size=384,
                distance=models.Distance.COSINE
            )
        )


def split_text(text: str):
    text = text.replace("\n", " ")
    sentences = text.split(".")

    return [
        sentence.strip() + "."
        for sentence in sentences
        if sentence.strip()
    ]


def add_document_to_vector_db(document_id: int, text: str):
    create_collection()
    chunks = split_text(text)

    for index, chunk in enumerate(chunks):
        point_id = str(uuid5(
            NAMESPACE_URL,
            f"doc_{document_id}_chunk_{index}"
        ))

        client.upsert(
            collection_name=COLLECTION,
            points=[
                models.PointStruct(
                    id=point_id,
                    vector=models.Document(
                        text=chunk,
                        model=MODEL
                    ),
                    payload={
                        "text": chunk,
                        "document_id": document_id,
                        "chunk_index": index
                    }
                )
            ],
            wait=True
        )


def search_documents(query: str, n_results: int = 1):
    create_collection()

    results = client.query_points(
        collection_name=COLLECTION,
        query=models.Document(
            text=query,
            model=MODEL
        ),
        limit=n_results,
        with_payload=True
    ).points

    return {
        "documents": [[
            point.payload["text"]
            for point in results
        ]],
        "metadatas": [[
            {
                "document_id": point.payload["document_id"],
                "chunk_index": point.payload["chunk_index"]
            }
            for point in results
        ]]
    }