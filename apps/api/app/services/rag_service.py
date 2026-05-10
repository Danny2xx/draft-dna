"""
RAG Service — vector search over source chunks using ChromaDB.
Falls back to keyword search when no vector store is available.
"""
import os
from typing import Optional
from app.core.config import settings


_chroma_client = None
_collection = None


def _get_collection():
    global _chroma_client, _collection
    if _collection is not None:
        return _collection
    try:
        import chromadb
        os.makedirs(settings.CHROMA_PATH, exist_ok=True)
        _chroma_client = chromadb.PersistentClient(path=settings.CHROMA_PATH)
        _collection = _chroma_client.get_or_create_collection("draftdna_sources")
        return _collection
    except Exception:
        return None


def add_chunks_to_vector_store(source_id: int, chunks: list[str], metadata: dict) -> list[str]:
    collection = _get_collection()
    if collection is None:
        return []

    ids = [f"src_{source_id}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [{
        **metadata,
        "source_id": source_id,
        "chunk_index": i,
    } for i in range(len(chunks))]

    try:
        collection.add(documents=chunks, ids=ids, metadatas=metadatas)
        return ids
    except Exception:
        return []


def retrieve_relevant_chunks(query: str, project_source_ids: list[int], n_results: int = 5) -> list[dict]:
    collection = _get_collection()
    if collection is None or not project_source_ids:
        return []

    try:
        where_filter = {"source_id": {"$in": project_source_ids}} if len(project_source_ids) > 1 else {"source_id": project_source_ids[0]}
        results = collection.query(query_texts=[query], n_results=min(n_results, 10), where=where_filter)

        chunks = []
        for i, doc in enumerate(results["documents"][0]):
            meta = results["metadatas"][0][i]
            chunks.append({
                "text": doc,
                "source_id": meta.get("source_id"),
                "source_title": meta.get("title", "Unknown"),
                "author": meta.get("author", ""),
                "year": meta.get("year", ""),
                "chunk_index": meta.get("chunk_index", 0),
            })
        return chunks
    except Exception:
        return []


def delete_source_chunks(source_id: int):
    collection = _get_collection()
    if collection is None:
        return
    try:
        collection.delete(where={"source_id": source_id})
    except Exception:
        pass
