from io import BytesIO
from pathlib import Path

import numpy as np
import open_clip
import torch
import torch.nn as nn
from PIL import Image, UnidentifiedImageError

from pixora.utils import normalize_embeddings


class TextAdapter(nn.Module):
    def __init__(self, embed_dim: int = 512, bottleneck: int = 64):
        super().__init__()
        self.down = nn.Linear(embed_dim, bottleneck)
        self.up = nn.Linear(bottleneck, embed_dim)
        nn.init.zeros_(self.up.weight)
        nn.init.zeros_(self.up.bias)
        nn.init.xavier_uniform_(self.down.weight)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return x + self.up(torch.nn.functional.gelu(self.down(x)))


class VisionAdapter(nn.Module):
    def __init__(self, embed_dim: int = 512, bottleneck: int = 64):
        super().__init__()
        self.down = nn.Linear(embed_dim, bottleneck)
        self.up = nn.Linear(bottleneck, embed_dim)
        nn.init.zeros_(self.up.weight)
        nn.init.zeros_(self.up.bias)
        nn.init.xavier_uniform_(self.down.weight)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return x + self.up(torch.nn.functional.gelu(self.down(x)))


def _infer_bottleneck(state_dict: dict[str, torch.Tensor]) -> int:
    down_weight = state_dict.get("down.weight")
    if down_weight is None or down_weight.ndim != 2:
        raise ValueError("Adapter checkpoint is missing a valid 'down.weight' tensor.")
    return int(down_weight.shape[0])


def load_adapters(
    checkpoint_path: Path | str,
    device: str = "cuda",
) -> tuple[nn.Module | None, nn.Module | None]:
    checkpoint = torch.load(checkpoint_path, map_location=device)
    if not isinstance(checkpoint, dict):
        raise ValueError("Adapter checkpoint must deserialize to a dictionary.")

    embed_dim = int(checkpoint.get("embed_dim", 512))

    text_state = checkpoint.get("text_adapter")
    if text_state is None and "model_state_dict" in checkpoint:
        text_state = checkpoint["model_state_dict"]

    text_adapter = None
    if text_state is not None:
        bottleneck = int(checkpoint.get("bottleneck", _infer_bottleneck(text_state)))
        text_adapter = TextAdapter(embed_dim, bottleneck).to(device)
        text_adapter.load_state_dict(text_state)
        text_adapter.eval()

    vision_state = checkpoint.get("vision_adapter")
    vision_adapter = None
    if vision_state is not None:
        bottleneck = int(checkpoint.get("bottleneck", _infer_bottleneck(vision_state)))
        vision_adapter = VisionAdapter(embed_dim, bottleneck).to(device)
        vision_adapter.load_state_dict(vision_state)
        vision_adapter.eval()

    return text_adapter, vision_adapter


class ClipEmbedder:
    def __init__(
        self,
        model_name: str,
        pretrained: str,
        device: str,
        adapter_checkpoint: Path | None = None,
        enable_vision_adapter: bool = False,
    ):
        self.device = device
        self.model, _, self.preprocess = open_clip.create_model_and_transforms(
            model_name, pretrained=pretrained, device=device
        )
        self.model.eval()
        self.tokenizer = open_clip.get_tokenizer(model_name)
        self._embedding_dim = int(getattr(self.model.visual, "output_dim"))
        self.text_adapter: nn.Module | None = None
        self.vision_adapter: nn.Module | None = None

        if adapter_checkpoint is not None and Path(adapter_checkpoint).is_file():
            text_adapter, vision_adapter = load_adapters(adapter_checkpoint, device=device)
            self.text_adapter = text_adapter
            if enable_vision_adapter:
                self.vision_adapter = vision_adapter

    @property
    def embedding_dim(self) -> int:
        return self._embedding_dim

    def _embed_pil_images(self, images: list[Image.Image]) -> np.ndarray:
        tensors = [self.preprocess(image) for image in images]
        if not tensors:
            return np.zeros((0, self.embedding_dim), dtype=np.float32)

        with torch.no_grad():
            image_batch = torch.stack(tensors).to(self.device)
            image_features = self.model.encode_image(image_batch).float()
            if self.vision_adapter is not None:
                image_features = self.vision_adapter(image_features)

        embeddings = image_features.cpu().numpy().astype(np.float32)
        return normalize_embeddings(embeddings)

    def embed_images(self, image_paths: list[Path]) -> tuple[np.ndarray, list[Path]]:
        images: list[Image.Image] = []
        valid_paths: list[Path] = []
        for path in image_paths:
            try:
                with Image.open(path) as pil_image:
                    image = pil_image.convert("RGB")
            except (UnidentifiedImageError, OSError):
                continue
            images.append(image)
            valid_paths.append(path)

        return self._embed_pil_images(images), valid_paths

    def embed_image_bytes(self, image_bytes: bytes) -> np.ndarray:
        try:
            with Image.open(BytesIO(image_bytes)) as pil_image:
                image = pil_image.convert("RGB")
        except (UnidentifiedImageError, OSError) as exc:
            raise ValueError("Unable to read image payload.") from exc
        return self._embed_pil_images([image])

    def embed_text(self, text: str) -> np.ndarray:
        with torch.no_grad():
            tokens = self.tokenizer([text]).to(self.device)
            text_features = self.model.encode_text(tokens).float()
            if self.text_adapter is not None:
                text_features = self.text_adapter(text_features)
        embeddings = text_features.cpu().numpy().astype(np.float32)
        return normalize_embeddings(embeddings)
