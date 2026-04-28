from pathlib import Path

from pixora.auth import login_to_huggingface
from pixora.config import AppConfig
from pixora.embeddings import ClipEmbedder
from pixora.utils import batched, discover_images, parse_image_metadata, stable_int64_id
from pixora.vector_store import MilvusVectorStore


class PixoraService:
    def __init__(self, config: AppConfig):
        self.config = config
        login_to_huggingface(config.hf_token)
        self.embedder = ClipEmbedder(
            config.model_name,
            config.pretrained,
            config.device,
            adapter_checkpoint=config.adapter_checkpoint,
            enable_vision_adapter=config.enable_vision_adapter,
        )
        self.store = MilvusVectorStore(config)

    def initialize_collection(self, drop_existing: bool = False) -> None:
        self.store.create_collection(
            dim=self.embedder.embedding_dim,
            drop_existing=drop_existing,
        )

    def index_directory(self, images_dir: Path, batch_size: int) -> int:
        self.store.create_collection(dim=self.embedder.embedding_dim)
        image_paths = discover_images(images_dir)
        inserted = 0

        for batch_paths in batched(image_paths, batch_size):
            embeddings, valid_paths = self.embedder.embed_images(batch_paths)
            if embeddings.shape[0] == 0:
                continue

            batch_path_strings = [str(path.resolve()) for path in valid_paths]
            ids = [stable_int64_id(path) for path in batch_path_strings]
            self.store.upsert_batch(ids=ids, paths=batch_path_strings, vectors=embeddings)
            inserted += len(ids)

        return inserted

    def search_text(self, query: str, top_k: int) -> list[dict]:
        query_vector = self.embedder.embed_text(query)
        return self.store.search(query_vector=query_vector, top_k=top_k)

    def search_image_path(self, image_path: Path, top_k: int) -> list[dict]:
        if not image_path.exists() or not image_path.is_file():
            raise ValueError(f"Invalid image path: {image_path}")
        query_vector, _ = self.embedder.embed_images([image_path])
        if query_vector.shape[0] == 0:
            raise RuntimeError("Unable to read/encode the query image.")
        return self.store.search(query_vector=query_vector, top_k=top_k)

    def search_image_bytes(self, image_bytes: bytes, top_k: int) -> list[dict]:
        query_vector = self.embedder.embed_image_bytes(image_bytes)
        if query_vector.shape[0] == 0:
            raise RuntimeError("Unable to read/encode uploaded image.")
        return self.store.search(query_vector=query_vector, top_k=top_k)

    def index_from_metadata_file(
        self,
        metadata_file: Path,
        images_dir: Path,
        batch_size: int,
        image_column: str = "image",
        caption_column: str | None = "caption",
    ) -> dict[str, int]:
        if not images_dir.exists() or not images_dir.is_dir():
            raise ValueError(f"Invalid images directory: {images_dir}")

        records = parse_image_metadata(
            metadata_file=metadata_file,
            image_column=image_column,
            caption_column=caption_column,
        )

        resolved_paths: list[Path] = []
        captions: list[str | None] = []
        missing_files = 0

        for image_name, caption in records:
            image_path = (images_dir / image_name).resolve()
            if not image_path.is_file():
                missing_files += 1
                continue
            resolved_paths.append(image_path)
            captions.append(caption)

        self.store.create_collection(dim=self.embedder.embedding_dim)
        inserted = 0
        invalid_images = 0

        for i in range(0, len(resolved_paths), batch_size):
            batch_paths = resolved_paths[i : i + batch_size]
            batch_captions = captions[i : i + batch_size]
            embeddings, valid_paths = self.embedder.embed_images(batch_paths)
            if embeddings.shape[0] == 0:
                invalid_images += len(batch_paths)
                continue

            batch_path_strings = [str(path.resolve()) for path in valid_paths]
            ids = [stable_int64_id(path) for path in batch_path_strings]
            caption_by_path = {
                str(path.resolve()): caption
                for path, caption in zip(batch_paths, batch_captions)
            }
            valid_captions = [caption_by_path[path] for path in batch_path_strings]

            self.store.upsert_batch_with_metadata(
                ids=ids,
                paths=batch_path_strings,
                vectors=embeddings,
                captions=valid_captions,
            )
            inserted += len(ids)
            invalid_images += len(batch_paths) - len(valid_paths)

        return {
            "metadata_rows": len(records),
            "matched_images": len(resolved_paths),
            "missing_files": missing_files,
            "invalid_images": invalid_images,
            "indexed": inserted,
        }
