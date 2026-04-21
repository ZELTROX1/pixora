import csv
import hashlib
from pathlib import Path
from typing import Iterable

import numpy as np


SUPPORTED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}


def normalize_embeddings(embeddings: np.ndarray) -> np.ndarray:
    norms = np.linalg.norm(embeddings, axis=1, keepdims=True)
    norms[norms == 0.0] = 1.0
    return embeddings / norms


def stable_int64_id(value: str) -> int:
    digest = hashlib.sha1(value.encode("utf-8")).hexdigest()[:16]
    return int(digest, 16) & 0x7FFFFFFFFFFFFFFF


def discover_images(images_dir: Path) -> list[Path]:
    if not images_dir.exists() or not images_dir.is_dir():
        raise ValueError(f"Invalid images directory: {images_dir}")

    return sorted(
        [
            path
            for path in images_dir.rglob("*")
            if path.is_file() and path.suffix.lower() in SUPPORTED_IMAGE_EXTENSIONS
        ]
    )


def batched(values: list[Path], batch_size: int) -> Iterable[list[Path]]:
    for i in range(0, len(values), batch_size):
        yield values[i : i + batch_size]


def parse_image_metadata(
    metadata_file: Path,
    image_column: str,
    caption_column: str | None = None,
) -> list[tuple[str, str | None]]:
    if not metadata_file.exists() or not metadata_file.is_file():
        raise ValueError(f"Invalid metadata file: {metadata_file}")

    with metadata_file.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        fieldnames = reader.fieldnames or []
        if image_column not in fieldnames:
            raise ValueError(
                f"Column '{image_column}' not found in metadata file. "
                f"Available columns: {fieldnames}"
            )
        if caption_column and caption_column not in fieldnames:
            raise ValueError(
                f"Column '{caption_column}' not found in metadata file. "
                f"Available columns: {fieldnames}"
            )

        by_image: dict[str, str | None] = {}
        for row in reader:
            image_name = (row.get(image_column) or "").strip()
            if not image_name:
                continue

            caption: str | None = None
            if caption_column:
                raw_caption = (row.get(caption_column) or "").strip()
                caption = raw_caption or None

            if image_name not in by_image:
                by_image[image_name] = caption

    return list(by_image.items())
