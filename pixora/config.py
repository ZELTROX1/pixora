import os
from dataclasses import dataclass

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

