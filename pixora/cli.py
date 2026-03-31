import argparse
from pathlib import Path

from pixora.config import AppConfig


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Pixora CLIP + Milvus similarity search")
    subparsers = parser.add_subparsers(dest="command", required=True)

    init_parser = subparsers.add_parser("init", help="Create and load Milvus collection")
    init_parser.add_argument(
        "--drop-existing",
        action="store_true",
        help="Drop existing collection before creating it",
    )

    index_parser = subparsers.add_parser("index", help="Index image directory")
    index_parser.add_argument("--images-dir", required=True, type=Path)
    index_parser.add_argument("--batch-size", type=int, default=None)

    index_csv_parser = subparsers.add_parser(
        "index-csv",
        help="Index images listed in metadata CSV/TXT",
    )
    index_csv_parser.add_argument("--metadata-file", required=True, type=Path)
    index_csv_parser.add_argument("--images-dir", required=True, type=Path)
    index_csv_parser.add_argument("--image-column", type=str, default="image")
    index_csv_parser.add_argument("--caption-column", type=str, default="caption")
    index_csv_parser.add_argument("--batch-size", type=int, default=None)

    search_text_parser = subparsers.add_parser("search-text", help="Text-to-image search")
    search_text_parser.add_argument("--query", required=True, type=str)
    search_text_parser.add_argument("--top-k", type=int, default=5)

    search_image_parser = subparsers.add_parser(
        "search-image", help="Image-to-image search"
    )
    search_image_parser.add_argument("--image-path", required=True, type=Path)
    search_image_parser.add_argument("--top-k", type=int, default=5)

    serve_parser = subparsers.add_parser("serve", help="Run Pixora HTTP API")
    serve_parser.add_argument("--api-host", default="0.0.0.0")
    serve_parser.add_argument("--api-port", type=int, default=8000)

    return parser


def main() -> None:
    parser = build_parser()
    args = parser.parse_args()

    if args.command == "init":
        from pixora.service import PixoraService

        config = AppConfig()
        service = PixoraService(config)
        service.initialize_collection(drop_existing=args.drop_existing)
        print(
            f"Initialized collection '{config.collection_name}' with "
            f"dim={service.embedder.embedding_dim}."
        )
        return

    if args.command == "index":
        from pixora.service import PixoraService

        config = AppConfig()
        service = PixoraService(config)
        batch_size = args.batch_size or config.default_batch_size
        print(f"Indexing images from {args.images_dir}...")
        indexed = service.index_directory(images_dir=args.images_dir, batch_size=batch_size)
        if indexed == 0:
            print(f"No images found in {args.images_dir}")
            return
        print(f"Indexed {indexed} images into '{config.collection_name}'.")
        return

    if args.command == "index-csv":
        from pixora.service import PixoraService

        config = AppConfig()
        service = PixoraService(config)
        batch_size = args.batch_size or config.default_batch_size
        print(
            f"Indexing from metadata '{args.metadata_file}' "
            f"using images in '{args.images_dir}'..."
        )
        summary = service.index_from_metadata_file(
            metadata_file=args.metadata_file,
            images_dir=args.images_dir,
            batch_size=batch_size,
            image_column=args.image_column,
            caption_column=args.caption_column,
        )
        print(f"Metadata rows: {summary['metadata_rows']}")
        print(f"Matched images: {summary['matched_images']}")
        print(f"Missing files: {summary['missing_files']}")
        print(f"Invalid images: {summary['invalid_images']}")
        print(f"Indexed: {summary['indexed']} into '{config.collection_name}'")
        return

    if args.command == "search-text":
        from pixora.service import PixoraService

        config = AppConfig()
        service = PixoraService(config)
        hits = service.search_text(query=args.query, top_k=args.top_k)
        print(f"Top {args.top_k} results for text: {args.query}")
        for rank, item in enumerate(hits, start=1):
            print(f"{rank}. score={item['score']:.4f} | {item['path']}")
        return

    if args.command == "search-image":
        from pixora.service import PixoraService

        config = AppConfig()
        service = PixoraService(config)
        hits = service.search_image_path(image_path=args.image_path, top_k=args.top_k)
        print(f"Top {args.top_k} results for image: {args.image_path}")
        for rank, item in enumerate(hits, start=1):
            print(f"{rank}. score={item['score']:.4f} | {item['path']}")
        return

    if args.command == "serve":
        import uvicorn

        uvicorn.run(
            "pixora.api:app",
            host=args.api_host,
            port=args.api_port,
            reload=False,
        )
        return

    parser.print_help()
