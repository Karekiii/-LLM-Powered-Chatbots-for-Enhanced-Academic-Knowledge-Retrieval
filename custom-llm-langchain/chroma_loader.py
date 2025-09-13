import os
from typing import List
from langchain_community.document_loaders import (
    PyPDFLoader, TextLoader, Docx2txtLoader,
    UnstructuredExcelLoader, UnstructuredPowerPointLoader
)
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings

class DocumentIngestor:
    def __init__(self):
        # Must match chatllm.py's settings exactly
        self.embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2",
            encode_kwargs={'normalize_embeddings': True}
        )
        self.vector_db = Chroma(
            embedding_function=self.embeddings,
            collection_name="llm_knowledge_base",
            persist_directory="./llm_db"  # Same path as chatllm.py
        )
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=1024,
            chunk_overlap=128,
            separators=["\n\n", "\n", " ", ""]
        )

    def ingest(self, file_path: str) -> bool:
        if not os.path.exists(file_path):
            print(f"File not found: {file_path}")
            return False

        try:
            ext = os.path.splitext(file_path)[1].lower()
            loader = {
                '.pdf': PyPDFLoader,
                '.txt': TextLoader,
                '.docx': Docx2txtLoader,
                '.xlsx': UnstructuredExcelLoader,
                '.pptx': UnstructuredPowerPointLoader
            }.get(ext, TextLoader)
            
            docs = loader(file_path).load()
            chunks = self.splitter.split_documents(docs)
            self.vector_db.add_documents(chunks)
            print(f"✅ Success: Added {len(chunks)} chunks from {os.path.basename(file_path)}")
            return True
        except Exception as e:
            print(f"❌ Failed to process {file_path}: {str(e)}")
            return False

if __name__ == "__main__":
    print("Document Ingestor - Add files to LLM knowledge base")
    ingestor = DocumentIngestor()
    
    while True:
        file_path = input("\nEnter file path (q to quit): ").strip()
        if file_path.lower() == 'q':
            break
        ingestor.ingest(file_path)