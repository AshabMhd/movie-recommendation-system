import { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);  // Always an array
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false); // Track if a search was made

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setResults([]);
    setSearched(false);

    try {
      const response = await axios.post('http://localhost:5000/recommend', { query });
      const data = Array.isArray(response.data) ? response.data : [];
      setResults(data);
      setSearched(true);
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to fetch recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App" style={{ padding: '2rem', maxWidth: '600px', margin: 'auto' }}>
      <h1>🎬 Movie Recommender</h1>

      <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
        <input
          type="text"
          placeholder="Enter a movie title"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1, padding: '0.5rem' }}
        />
        <button onClick={handleSearch} disabled={loading} style={{ padding: '0.5rem 1rem' }}>
          {loading ? 'Loading...' : 'Get Recommendations'}
        </button>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && searched && results.length === 0 && !error && (
  <div style={{ opacity: 0.9 }}>
    <p>No exact matches found for "<strong>{query}</strong>".</p>
    <p>Here are some random picks you might like:</p>
    <ul style={{ listStyle: 'none', padding: 0 }}>
      {[
        { title: "Inception", genres: "Action, Sci-Fi" },
        { title: "The Shawshank Redemption", genres: "Drama" },
        { title: "Interstellar", genres: "Adventure, Drama, Sci-Fi" },
        { title: "The Dark Knight", genres: "Action, Crime, Drama" },
        { title: "Pulp Fiction", genres: "Crime, Drama" },
      ].sort(() => 0.5 - Math.random()).slice(0, 3).map((movie, idx) => (
        <li
          key={idx}
          style={{
            padding: '1rem',
            marginBottom: '1rem',
            borderRadius: '8px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
          }}
        >
          <strong>{movie.title}</strong><br />
          <em>{movie.genres}</em>
        </li>
      ))}
    </ul>
  </div>
)}
      {!loading && !searched && (
        <p style={{ opacity: 0.7 }}>No recommendations yet. Try searching!</p>
      )}

      {Array.isArray(results) && results.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {results.map((movie, idx) => (
            <li
              key={idx}
              style={{
                padding: '1rem',
                marginBottom: '1rem',
                borderRadius: '8px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
              }}
            >
              <strong>{movie.title}</strong><br />
              <em>{movie.genres || 'No genre info'}</em>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
