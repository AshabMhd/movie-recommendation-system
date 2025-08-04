from flask import Flask, request, jsonify
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neighbors import NearestNeighbors
import json
import joblib

app = Flask(__name__)
from flask_cors import CORS
CORS(app)

# Load data
movies = pd.read_csv('movies_with_metadata.csv')
movies['soup'] = movies['genres'].fillna('') + " " + movies['title'].fillna('')

# Vectorize
tfidf = TfidfVectorizer(stop_words="english")
tfidf_matrix = tfidf.fit_transform(movies['soup'])

# KNN Model
knn = NearestNeighbors(n_neighbors=10, metric='cosine')
knn.fit(tfidf_matrix)

@app.route('/recommend', methods=['POST'])
def recommend():
    data = request.get_json()
    input_text = data.get('query', '').strip()

    # Try to get index of exact or close movie title
    idx = None
    if input_text in movies['title'].values:
        idx = movies[movies['title'] == input_text].index[0]

    # Build query vector: use exact movie vector if found, else transform input text
    if idx is not None:
        query_vector = tfidf_matrix[idx]
    else:
        query_vector = tfidf.transform([input_text])

    # Always run KNN neighbors, fallback to top 10 anyway
    distances, indices = knn.kneighbors(query_vector, n_neighbors=10)
    results = movies.iloc[indices[0]].to_dict(orient='records')

    return jsonify(results)


@app.route('/')
def index():
    return 'Movie Recommender Backend Running'

if __name__ == '__main__':
    app.run(debug=True)
