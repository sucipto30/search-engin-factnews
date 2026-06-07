import pandas as pd
from rank_bm25 import BM25Okapi
from src.preprocess import preprocess_text

class BM25SearchEngine:
    def __init__(self, data_path):
        self.data_path = data_path
        self.df = None
        self.bm25 = None

    def load_data_and_index(self):
        print(f"Loading data from {self.data_path}...")
        self.df = pd.read_csv(self.data_path)
        self.df = self.df.fillna("")
        
        # Combine title and content for better indexing
        corpus = self.df['title'] + " " + self.df['content']
        
        print("Tokenizing corpus for BM25...")
        tokenized_corpus = [preprocess_text(doc) for doc in corpus]
        
        print("Building BM25 Index...")
        self.bm25 = BM25Okapi(tokenized_corpus)
        print("BM25 Index ready!")

    def search(self, query, top_n=10):
        tokenized_query = preprocess_text(query)
        scores = self.bm25.get_scores(tokenized_query)
        
        # Get top matching indices
        top_indices = sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)[:top_n]
        
        results = []
        for idx in top_indices:
            if scores[idx] > 0:
                content = self.df.iloc[idx]['content']
                results.append({
                    "title": self.df.iloc[idx]['title'],
                    "content": content[:500] + "..." if len(content) > 500 else content,
                    "url": self.df.iloc[idx]['url'],
                    "source": self.df.iloc[idx]['source'],
                    "author": self.df.iloc[idx]['author'],
                    "score": round(scores[idx], 4),
                    "timestamp": self.df.iloc[idx]['timestamp']
                })
        return results