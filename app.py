from flask import Flask, request, render_template
from src.bm25_engine import BM25SearchEngine

import os

app = Flask(__name__)

# Initialize search engine
data_path = os.path.join("data", "cleaned", "news_cleaned.csv")
engine = BM25SearchEngine(data_path)
engine.load_data_and_index()

@app.route("/", methods=["GET"])
def index():
    return render_template("index.html")

@app.route("/search", methods=["GET"])
def search():
    query = request.args.get("q", "")
    if not query:
        return render_template("index.html")
    
    results = engine.search(query, top_n=10)
    return render_template("result.html", query=query, results=results, count=len(results))

if __name__ == "__main__":
    app.run(debug=True, port=5000)