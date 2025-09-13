import os
from langchain_community.llms import Ollama
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_chroma import Chroma
from langchain.memory import ConversationBufferMemory
from langchain.chains import ConversationalRetrievalChain

class Chatbot:
    def __init__(self):
        # Initialize components with same settings as loader
        self.embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2",
            encode_kwargs={'normalize_embeddings': True}
        )
        
        # Must match chroma_loader's collection name and path
        self.vector_db = Chroma(
            embedding_function=self.embeddings,
            collection_name="llm_knowledge_base",  # Changed to match loader
            persist_directory="./llm_db"  # Changed to match loader
        )
        
        self.llm = Ollama(
            model="llama3",
            temperature=0.7,
            num_ctx=2048
        )
        
        self.memory = ConversationBufferMemory(
            memory_key="chat_history",
            return_messages=True,
            input_key="question",
            output_key="answer"
        )
        
        self.chain = ConversationalRetrievalChain.from_llm(
            llm=self.llm,
            retriever=self.vector_db.as_retriever(search_kwargs={"k": 4}),
            memory=self.memory,
            verbose=True
        )

    def get_response(self, user_input):
        try:
            response = self.chain.invoke({"question": user_input})
            return response["answer"]
        except Exception as e:
            return f"Error: {str(e)}"

# Singleton instance
chatbot = Chatbot()

# The exact function app.py expects
def chatbot_response(user_input):
    return chatbot.get_response(user_input)