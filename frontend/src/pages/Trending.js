import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Trending = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTrendingMovies = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/movies/trending/popular');
      
      if (response.data.success) {
        setMovies(response.data.movies || []);
      } else {
        setError('Failed to load trending movies');
      }
    } catch (error) {
      console.error('Error fetching trending movies:', error);
      setError('Failed to load trending movies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrendingMovies();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading trending movies...</p>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>🔥 Trending Movies</h2>
          <p className="text-muted">Popular movies everyone is talking about</p>
        </div>
        <button 
          className="btn btn-outline-primary"
          onClick={fetchTrendingMovies}
          disabled={loading}
        >
          🔄 Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-warning">
          <strong>⚠️ {error}</strong>
        </div>
      )}

      <div className="row">
        {movies.length === 0 ? (
          <div className="col-12 text-center py-5">
            <div style={{ fontSize: '4rem' }}>🎬</div>
            <h4 className="mt-3">No Trending Movies</h4>
            <p className="text-muted">Try refreshing or check your connection</p>
            <button 
              className="btn btn-primary"
              onClick={fetchTrendingMovies}
            >
              🔄 Try Again
            </button>
          </div>
        ) : (
          movies.map(movie => (
            <div key={movie.id} className="col-md-3 mb-4">
              <div className="card h-100 shadow-sm">
                <img 
                  src={movie.poster || '/placeholder-poster.jpg'} 
                  className="card-img-top"
                  alt={movie.title}
                  style={{ height: '350px', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = '/placeholder-poster.jpg';
                  }}
                />
                <div className="card-body d-flex flex-column">
                  <h6 className="card-title">{movie.title}</h6>
                  <p className="card-text text-muted small">{movie.year}</p>
                  <div className="mt-auto">
                    <div className="d-grid gap-2">
                      <Link 
                        to={`/movie/${movie.id}`} 
                        className="btn btn-primary btn-sm"
                      >
                        🎬 View Details
                      </Link>
                      <Link 
                        to={`/add-review/${movie.id}`} 
                        className="btn btn-success btn-sm"
                      >
                        ⭐ Add Review
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Trending;