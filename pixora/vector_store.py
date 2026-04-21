from pathlib import Path

import numpy as np
from pymilvus import (
    Collection,
    CollectionSchema,
    DataType,
    FieldSchema,
    connections,
    utility,
)

from pixora.config import AppConfig


class MilvusVectorStore:
    def __init__(self, config: AppConfig):
        self.config = config
        connections.connect(host=config.host, port=config.port)
        self.collection: Collection | None = None

    def collection_exists(self) -> bool:
        return utility.has_collection(self.config.collection_name)

    def create_collection(self, dim: int, drop_existing: bool = False) -> None:
        if drop_existing and self.collection_exists():
            utility.drop_collection(self.config.collection_name)

        if not self.collection_exists():
            fields = [
                FieldSchema(
                    name="id",
                    dtype=DataType.INT64,
                    is_primary=True,
                    auto_id=False,
                ),
                FieldSchema(name="path", dtype=DataType.VARCHAR, max_length=1024),
                FieldSchema(name="filename", dtype=DataType.VARCHAR, max_length=255),
                FieldSchema(name="embedding", dtype=DataType.FLOAT_VECTOR, dim=dim),
                FieldSchema(name="caption", dtype=DataType.VARCHAR, max_length=4096),
            ]
            schema = CollectionSchema(fields, description="Pixora image embeddings")
            collection = Collection(name=self.config.collection_name, schema=schema)
            collection.create_index(
                field_name="embedding",
                index_params={
                    "metric_type": "IP",
                    "index_type": "HNSW",
                    "params": {"M": 16, "efConstruction": 200},
                },
            )

        self.collection = Collection(self.config.collection_name)
        self.collection.load()

    def load_collection(self) -> None:
        if not self.collection_exists():
            raise RuntimeError(
                f"Collection '{self.config.collection_name}' does not exist. "
                "Run init/index first."
            )
        self.collection = Collection(self.config.collection_name)
        self.collection.load()

    def upsert_batch(self, ids: list[int], paths: list[str], vectors: np.ndarray) -> None:
        if self.collection is None:
            self.load_collection()
        assert self.collection is not None

        filenames = [Path(path).name for path in paths]
        data = [ids, paths, filenames, vectors.tolist()]

        field_names = {field.name for field in self.collection.schema.fields}
        if "caption" in field_names:
            captions = ["" for _ in paths]
            data.append(captions)

        self._upsert(data=data, ids=ids)

    def upsert_batch_with_metadata(
        self,
        ids: list[int],
        paths: list[str],
        vectors: np.ndarray,
        captions: list[str | None],
    ) -> None:
        if self.collection is None:
            self.load_collection()
        assert self.collection is not None

        filenames = [Path(path).name for path in paths]
        data = [ids, paths, filenames, vectors.tolist()]

        field_names = {field.name for field in self.collection.schema.fields}
        if "caption" in field_names:
            safe_captions = [(caption or "")[:4096] for caption in captions]
            data.append(safe_captions)

        self._upsert(data=data, ids=ids)

    def _upsert(self, data: list, ids: list[int]) -> None:
        if hasattr(self.collection, "upsert"):
            self.collection.upsert(data)
        else:
            expr = f"id in [{','.join(str(i) for i in ids)}]"
            self.collection.delete(expr=expr)
            self.collection.insert(data)
        self.collection.flush()

    def search(self, query_vector: np.ndarray, top_k: int) -> list[dict]:
        if self.collection is None:
            self.load_collection()
        assert self.collection is not None

        search_result = self.collection.search(
            data=query_vector.tolist(),
            anns_field="embedding",
            param={"metric_type": "IP", "params": {"ef": 64}},
            limit=top_k,
            output_fields=["path", "filename"],
        )

        hits: list[dict] = []
        for hit in search_result[0]:
            path_value = hit.entity.get("path")
            filename_value = hit.entity.get("filename")
            hits.append(
                {
                    "id": int(hit.id),
                    "score": float(hit.distance),
                    "path": str(path_value) if path_value is not None else "",
                    "filename": str(filename_value) if filename_value is not None else "",
                }
            )
        return hits
