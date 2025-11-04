import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const MovieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movieData, setMovieData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMovieDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      console.log(`🔄 Fetching movie details for: ${id}`);
      
      const response = await axios.get(`${API_BASE_URL}/api/movies/${id}`);
      console.log('📦 Movie API response:', response.data);
      
      if (response.data.success) {
        setMovieData(response.data.movie);
        setReviews(response.data.reviews || []);
        console.log('✅ Movie data loaded successfully');
      } else {
        setError(response.data.error || 'Movie not found');
        console.log('❌ Movie API returned failure');
      }
    } catch (error) {
      console.error('❌ Error fetching movie details:', error);
      if (error.response) {
        setError(error.response.data.error || 'Server error loading movie');
      } else if (error.request) {
        setError('Cannot connect to server. Please check if backend is running.');
      } else {
        setError('Unexpected error: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMovieDetails();
  }, [fetchMovieDetails]);

  const handleRetry = () => {
    fetchMovieDetails();
  };

  if (loading) {
    return (
      <div className="container mt-4 text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading movie details...</p>
        <p className="text-muted small">Fetching from OMDb API</p>
      </div>
    );
  }

  if (error || !movieData) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>❌ Failed to Load Movie</h4>
          <p><strong>Error:</strong> {error}</p>
          <p className="text-muted">This might be due to:</p>
          <ul>
            <li>Invalid movie ID</li>
            <li>OMDb API temporary issue</li>
            <li>Network connection problem</li>
            <li>Backend server not running</li>
          </ul>
          <div className="mt-3">
            <button onClick={handleRetry} className="btn btn-primary me-2">
              🔄 Try Again
            </button>
            <button onClick={() => navigate('/search')} className="btn btn-success me-2">
              🔍 Search Movies
            </button>
            <button onClick={() => navigate('/trending')} className="btn btn-info">
              🔥 Trending Movies
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {/* Movie Header */}
      <div className="row">
        <div className="col-md-4">
          <img 
            src={movieData.poster} 
            className="img-fluid rounded shadow movie-poster"
            alt={movieData.title}
            onError={(e) => {
              e.target.src = '/placeholder-poster.jpg';
              console.log('🖼️ Using placeholder image');
            }}
          />
        </div>
        
        <div className="col-md-8">
          <div className="d-flex justify-content-between align-items-start mb-4">
            <div>
              <h1 className="display-5 mb-2">{movieData.title}</h1>
              <p className="text-muted h5 mb-3">{movieData.year}</p>
            </div>
            <Link 
              to={`/add-review/${id}`} 
              className="btn btn-success btn-lg"
            >
              ✏️ Add Review
            </Link>
          </div>

          {/* Movie Info */}
          <div className="row mb-4">
            <div className="col-md-6">
              <p><strong>🎭 Genre:</strong> {movieData.genre}</p>
              <p><strong>⏱️ Runtime:</strong> {movieData.runtime}</p>
              <p><strong>📅 Released:</strong> {movieData.released}</p>
            </div>
            <div className="col-md-6">
              <p><strong>🎬 Director:</strong> {movieData.director}</p>
              <p><strong>👥 Actors:</strong> {movieData.actors}</p>
              <p><strong>⭐ IMDB Rating:</strong> {movieData.imdbRating}/10</p>
            </div>
          </div>

          {/* Plot */}
          <div className="card bg-light mb-4">
            <div className="card-body">
              <h5 className="card-title">📖 Plot Overview</h5>
              <p className="card-text">{movieData.overview}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3>💬 User Reviews ({reviews.length})</h3>
          <div>
            <span className="badge bg-primary me-2">
              Average Rating: {movieData.averageRating || 'No ratings yet'}
            </span>
            <Link 
              to={`/add-review/${id}`} 
              className="btn btn-primary"
            >
              ➕ Add Your Review
            </Link>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="text-center py-5 bg-light rounded">
            <div style={{ fontSize: '4rem' }}>💬</div>
            <h4 className="mt-3">No Reviews Yet</h4>
            <p className="text-muted">Be the first to share your thoughts about this movie!</p>
            <Link to={`/add-review/${id}`} className="btn btn-primary btn-lg">
              ✨ Write First Review
            </Link>
          </div>
        ) : (
          <div className="row">
            {reviews.map(review => (
              <div key={review.id} className="col-md-6 mb-3">
                <div className="card h-100">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <h6 className="card-title mb-1">{review.userName}</h6>
                        <div className="mb-2">
                          {Array.from({ length: 5 }, (_, i) => (
                            <span 
                              key={i} 
                              className={i < review.rating ? 'text-warning' : 'text-muted'}
                              style={{ fontSize: '1.2rem' }}
                            >
                              ⭐
                            </span>
                          ))}
                          <span className="ms-2 text-muted">({review.rating}/5)</span>
                        </div>
                      </div>
                      <small className="text-muted">
                        {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Recent'}
                      </small>
                    </div>
                    
                    <p className="card-text">{review.comment}</p>
                    
                    <div className="mt-3">
                      <small className="text-muted">
                        Review ID: {review.id.substring(0, 8)}...
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetail;