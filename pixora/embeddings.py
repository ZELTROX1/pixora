from io import BytesIO
from pathlib import Path

import numpy as np
import open_clip
import torch
from PIL import Image, UnidentifiedImageError

from pixora.utils import normalize_embeddings


class ClipEmbedder:
    def __init__(self, model_name: str, pretrained: str, device: str):
        self.device = device
        self.model, _, self.preprocess = open_clip.create_model_and_transforms(
            model_name, pretrained=pretrained, device=device
        )
        self.model.eval()
        self.tokenizer = open_clip.get_tokenizer(model_name)
        self._embedding_dim = int(getattr(self.model.visual, "output_dim"))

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
        embeddings = text_features.cpu().numpy().astype(np.float32)
        return normalize_embeddings(embeddings)
