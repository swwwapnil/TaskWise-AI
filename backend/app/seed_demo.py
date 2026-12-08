from qdrant_client import models
from .services.embedding_service import client, MODEL

COLLECTION = "demo_documents"

SAMPLE_DOCUMENTS = [
    "Python is a high-level programming language used for software development and automation.",
    "FastAPI is a Python framework used to build fast REST APIs.",
    "SQL is used to manage and query relational databases.",
    "Machine learning enables computers to learn patterns from data.",
    "Employees receive 18 paid leave days every year under the sample HR policy.",
    "Employees can work remotely with approval from their manager.",
    "Git is a version control system used to track source code changes.",
    "Docker packages applications and their dependencies into containers.",
    "TaskWise AI helps teams manage tasks, documents and organizational knowledge.",
    "JWT authentication is used to securely authenticate application users."
]


def seed_demo():
    if not client.collection_exists(COLLECTION):
        client.create_collection(
            collection_name=COLLECTION,
            vectors_config=models.VectorParams(
                size=384,
                distance=models.Distance.COSINE
            )
        )

    points = []

    for index, text in enumerate(SAMPLE_DOCUMENTS):
        points.append(
            models.PointStruct(
                id=index + 1,
                vector=models.Document(
                    text=text,
                    model=MODEL
                ),
                payload={"text": text}
            )
        )

    client.upsert(
        collection_name=COLLECTION,
        points=points,
        wait=True
    )

    print("Demo knowledge base created successfully!")


if __name__ == "__main__":
    seed_demo()