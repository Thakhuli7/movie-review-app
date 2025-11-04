import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const Search = () => {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchMovies = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${API_BASE_URL}/api/movies/search?query=${query}`);
      
      if (response.data.success) {
        setMovies(response.data.movies);
      } else {
        setError(response.data.error || 'No movies found');
        setMovies([]);
      }
    } catch (error) {
      console.error('Error searching movies:', error);
      setError('Failed to search movies. Please check if server is running.');
      setMovies([]);
    }
    setLoading(false);
  };

  return (
    <div className="container mt-4">
      <h2>🔍 Search Movies</h2>
      <p className="text-muted">Search real movies from OMDb database</p>
      
      <form onSubmit={searchMovies} className="mb-4">
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Search for movies... (try: avengers, batman, superman)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Searching...' : '🔍 Search'}
          </button>
        </div>
      </form>

      {error && (
        <div className="alert alert-warning">
          <strong>⚠️ {error}</strong>
        </div>
      )}

      <div className="row">
        {movies.map(movie => (
          <div key={movie.id} className="col-md-4 mb-4">
            <div className="card h-100">
              <img 
                src={movie.poster || '/placeholder-poster.jpg'} 
                className="card-img-top"
                alt={movie.title}
                style={{ height: '400px', objectFit: 'cover' }}
                onError={(e) => {
                  e.target.src = '/placeholder-poster.jpg';
                }}
              />
              <div className="card-body d-flex flex-column">
                <h5 className="card-title">{movie.title}</h5>
                <p className="card-text">
                  <strong>Year:</strong> {movie.year}
                </p>
                <div className="mt-auto">
                  <Link to={`/movie/${movie.id}`} className="btn btn-primary me-2">
                    View Details
                  </Link>
                  <Link to={`/add-review/${movie.id}`} className="btn btn-success">
                    Add Review
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {movies.length === 0 && !loading && query && !error && (
        <div className="text-center text-muted">
          <p>No movies found. Try searching for: "avengers", "batman", "superman"</p>
        </div>
      )}
    </div>
  );
};

export default Search;