import os
from dataclasses import dataclass
from pathlib import Path

import torch


@dataclass
class AppConfig:
    host: str = os.getenv("MILVUS_HOST", "127.0.0.1")
    port: str = os.getenv("MILVUS_PORT", "19530")
    collection_name: str = os.getenv("MILVUS_COLLECTION", "pixora_images")
    model_name: str = os.getenv("CLIP_MODEL", "ViT-B-32")
    pretrained: str = os.getenv("CLIP_PRETRAINED", "openai")
    device: str = os.getenv(
        "PIXORA_DEVICE", "cuda" if torch.cuda.is_available() else "cpu"
    )
    default_batch_size: int = int(os.getenv("PIXORA_BATCH_SIZE", "16"))
    adapter_checkpoint: Path | None = (
        Path(os.getenv("PIXORA_ADAPTER_PATH", "text_adapter.pth")).expanduser()
    )
    enable_vision_adapter: bool = (
        os.getenv("PIXORA_ENABLE_VISION_ADAPTER", "false").lower() == "true"
    )
    hf_token: str | None = os.getenv("HF_TOKEN") or os.getenv("HUGGINGFACE_HUB_TOKEN")

