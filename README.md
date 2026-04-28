# Pixora - CLIP Embedding Similarity Search

Pixora provides an end-to-end CLI + API for image retrieval using:
- `open_clip` for image/text embeddings
- `Milvus` for vector storage and ANN search

## Prerequisites

- Milvus container running from [docker-compose.yml](docker-compose.yml)
- Python dependencies installed from [pyproject.toml](pyproject.toml)



## CLI Commands

Initialize collection (creates Milvus schema for image embeddings):

```bash
python main.py init
```

Recreate collection:

```bash
python main.py init --drop-existing
```

Index images from a folder:

```bash
python main.py index --images-dir /absolute/path/to/images --batch-size 16
```

Index images from metadata CSV/TXT (`image` column with filenames):

```bash
python main.py index-csv \
  --metadata-file data/captions.txt \
  --images-dir data/Images \
  --image-column image \
  --caption-column caption \
  --batch-size 32
```

Search by text:

```bash
python main.py search-text --query "a red sports car" --top-k 5
```

Search by image:

```bash
python main.py search-image --image-path /absolute/path/to/query.jpg --top-k 5
```

Run API server:

```bash
python main.py serve --api-host 0.0.0.0 --api-port 8000
```

## API

Health check:

```bash
curl http://127.0.0.1:8000/health
```

Image similarity search (upload image file):

```bash
curl -X POST "http://127.0.0.1:8000/search/image?top_k=5" \
  -F "file=@/absolute/path/to/query.jpg"
```

Example response:

```json
{
  "top_k": 5,
  "results": [
    {
      "id": 724972201221830139,
      "score": 0.8621,
      "path": "/absolute/path/to/dataset/car_001.jpg",
      "filename": "car_001.jpg"
    }
  ]
}
```

## Environment Variables

- `MILVUS_HOST` (default: `127.0.0.1`)
- `MILVUS_PORT` (default: `19530`)
- `MILVUS_COLLECTION` (default: `pixora_images`)
- `CLIP_MODEL` (default: `ViT-B-32`)
- `CLIP_PRETRAINED` (default: `openai`)
- `PIXORA_DEVICE` (default: `cuda` if available, else `cpu`)
- `PIXORA_BATCH_SIZE` (default: `16`)
- `PIXORA_ADAPTER_PATH` (default: `text_adapter.pth`; optional text/vision adapter checkpoint)
- `PIXORA_ENABLE_VISION_ADAPTER` (default: `false`; set `true` only if your checkpoint includes a vision adapter and you plan to re-index image vectors)
- `HF_TOKEN` or `HUGGINGFACE_HUB_TOKEN` (optional; used for Hugging Face login at startup)

## Adapter Integration

Pixora now loads an adapter checkpoint automatically if `text_adapter.pth` exists in the project root, or from the path set in `PIXORA_ADAPTER_PATH`.

- Text adapter is applied during text search embedding.
- Vision adapter is only applied when `PIXORA_ENABLE_VISION_ADAPTER=true`.
- If you enable a vision adapter, re-index your collection so stored image vectors match the adapted image encoder output.

## Hugging Face Login

Pixora can log into Hugging Face automatically at startup when `HF_TOKEN` or `HUGGINGFACE_HUB_TOKEN` is set in the environment.

PowerShell example:

```powershell
$env:HF_TOKEN="your_token_here"
python main.py search-text --query "a red sports car" --top-k 5
```
