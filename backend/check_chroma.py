import os
import chromadb
from chromadb.utils import embedding_functions

# ChromaDB persistent storage
CHROMA_DIR = os.path.join(os.path.dirname(__file__), "..", "data", "chroma")

# Initialize ChromaDB client
client = chromadb.PersistentClient(path=CHROMA_DIR)

# Use sentence-transformers for embeddings
embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="all-MiniLM-L6-v2"
)

def check_db():
    print(f"Checking ChromaDB at {CHROMA_DIR}...")
    collections = client.list_collections()
    print(f"Found {len(collections)} collections:")
    for col in collections:
        c = client.get_collection(name=col.name, embedding_function=embedding_fn)
        count = c.count()
        print(f"- {col.name}: {count} documents")
        if count > 0:
            peek = c.get(limit=1)
            print(f"  Sample ID: {peek['ids'][0] if peek['ids'] else 'None'}")
            print(f"  Sample Metadata: {peek['metadatas'][0] if peek['metadatas'] else 'None'}")

if __name__ == "__main__":
    check_db()
