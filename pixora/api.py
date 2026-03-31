from functools import lru_cache

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from pydantic import BaseModel

from pixora.config import AppConfig
from pixora.service import PixoraService


class SearchHit(BaseModel):
    id: int
    score: float
    path: str
    filename: str


class ImageSearchResponse(BaseModel):
    top_k: int
    results: list[SearchHit]


@lru_cache(maxsize=1)
def get_service() -> PixoraService:
    config = AppConfig()
    return PixoraService(config)


app = FastAPI(
    title="Pixora API",
    description="Image embedding and similarity search API backed by CLIP + Milvus",
    version="0.1.0",
)


@app.on_event("startup")
def startup() -> None:
    service = get_service()
    if service.store.collection_exists():
        service.store.load_collection()
    else:
        service.initialize_collection(drop_existing=False)


@app.get("/health")
def health() -> dict:
    service = get_service()
    return {
        "status": "ok",
        "collection": service.config.collection_name,
        "device": service.config.device,
    }


@app.post("/search/image", response_model=ImageSearchResponse)
async def search_image(
    file: UploadFile = File(...),
    top_k: int = Query(default=5, ge=1, le=100),
) -> ImageSearchResponse:
    payload = await file.read()
    if not payload:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    service = get_service()
    try:
        hits = service.search_image_bytes(image_bytes=payload, top_k=top_k)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return ImageSearchResponse(top_k=top_k, results=[SearchHit(**hit) for hit in hits])

