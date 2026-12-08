from collections import deque
from threading import Lock
from time import monotonic

from fastapi import APIRouter, HTTPException, Query
from qdrant_client import models

from ..services.embedding_service import client, MODEL


router = APIRouter(
    prefix="/demo",
    tags=["Public Demo"]
)

COLLECTION = "demo_documents"

request_times = deque()
rate_lock = Lock()


# Limit excessive public requests
def check_rate_limit():
    now = monotonic()

    with rate_lock:
        while request_times and now - request_times[0] >= 60:
            request_times.popleft()

        if len(request_times) >= 20:
            raise HTTPException(
                status_code=429,
                detail="Demo search limit reached. Try again shortly."
            )

        request_times.append(now)


# Public AI search endpoint
@router.get("/search")
def demo_search(
    query: str = Query(..., min_length=2, max_length=200)
):
    query = query.strip()

    if len(query) < 2:
        raise HTTPException(
            status_code=400,
            detail="Enter a valid search query."
        )

    check_rate_limit()

    try:
        results = client.query_points(
            collection_name=COLLECTION,
            query=models.Document(
                text=query,
                model=MODEL
            ),
            limit=3,
            with_payload=True
        ).points

        return {
            "query": query,
            "results": [
                point.payload["text"]
                for point in results
            ]
        }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Demo search is temporarily unavailable."
        )