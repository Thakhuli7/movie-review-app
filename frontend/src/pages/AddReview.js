
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const AddReview = () => {
  const { movieId } = useParams();
  const navigate = useNavigate();
  
  const [movie, setMovie] = useState(null);
  const [formData, setFormData] = useState({
    rating: 5,
    comment: '',
    userName: ''
  });
  const [loading, setLoading] = useState(false);
  const [movieLoading, setMovieLoading] = useState(true);
  const [error, setError] = useState('');

  const getUserId = () => {
    let userId = localStorage.getItem('userId');
    if (!userId) {
      userId = 'user_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('userId', userId);
    }
    return userId;
  };

  const getUserName = () => {
    return localStorage.getItem('userName') || '';
  };

  useEffect(() => {
    fetchMovieDetails();
    setFormData(prev => ({
      ...prev,
      userName: getUserName()
    }));
  }, [movieId]);

  const fetchMovieDetails = async () => {
    try {
      setMovieLoading(true);
      console.log('🎬 Fetching movie details for:', movieId);
      
      const response = await axios.get(`${API_BASE_URL}/api/movies/${movieId}`);
      
      if (response.data.success) {
        setMovie(response.data.movie);
        console.log('✅ Movie details loaded:', response.data.movie.title);
      } else {
        setError('Failed to load movie details: ' + response.data.error);
      }
    } catch (error) {
      console.error('❌ Error fetching movie:', error);
      if (error.response) {
        setError('Failed to load movie: ' + error.response.data.error);
      } else if (error.request) {
        setError('Cannot connect to server. Please check if backend is running.');
      } else {
        setError('Unexpected error: ' + error.message);
      }
    } finally {
      setMovieLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.comment.trim()) {
      setError('Please write a review comment');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const reviewData = {
        movieId,
        userId: getUserId(),
        userName: formData.userName || 'Anonymous User',
        rating: parseInt(formData.rating),
        comment: formData.comment.trim(),
        movieTitle: movie?.title || 'Unknown Movie',
        moviePoster: movie?.poster || null
      };

      console.log('📤 Submitting review:', reviewData);

      const response = await axios.post(`${API_BASE_URL}/api/reviews`, reviewData);

      if (response.data.success) {
        // Save user name for future use
        if (formData.userName) {
          localStorage.setItem('userName', formData.userName);
        }
        
        alert('✅ Review submitted successfully!');
        navigate(`/movie/${movieId}`);
      } else {
        setError(response.data.error || 'Failed to submit review');
      }
    } catch (error) {
      console.error('❌ Review submission error:', error);
      if (error.response) {
        setError('Server error: ' + (error.response.data.error || 'Failed to add review'));
      } else if (error.request) {
        setError('Cannot connect to server. Please check if backend is running.');
      } else {
        setError('Unexpected error: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (movieLoading) {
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

  if (error && !movie) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>❌ Failed to Load Movie</h4>
          <p>{error}</p>
          <div className="mt-3">
            <button onClick={fetchMovieDetails} className="btn btn-primary me-2">
              🔄 Try Again
            </button>
            <Link to="/search" className="btn btn-success">
              🔍 Search Movies
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header bg-primary text-white">
              <h4 className="mb-0">✏️ Write a Review</h4>
            </div>
            <div className="card-body">
              {/* Movie Info */}
              {movie && (
                <div className="mb-4 p-3 bg-light rounded">
                  <div className="row align-items-center">
                    <div className="col-md-3">
                      <img 
                        src={movie.poster || '/placeholder-poster.jpg'} 
                        alt={movie.title}
                        className="img-fluid rounded shadow"
                        onError={(e) => {
                          e.target.src = '/placeholder-poster.jpg';
                        }}
                      />
                    </div>
                    <div className="col-md-9">
                      <h5 className="mb-1">{movie.title}</h5>
                      <p className="text-muted mb-1">{movie.year} • {movie.genre}</p>
                      <p className="mb-0 small">{movie.overview}</p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="alert alert-danger">
                  <strong>❌ Error:</strong> {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* User Name */}
                <div className="mb-3">
                  <label htmlFor="userName" className="form-label fw-bold">
                    Your Name (optional)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="userName"
                    name="userName"
                    value={formData.userName}
                    onChange={handleChange}
                    placeholder="Enter your name or stay anonymous"
                  />
                </div>

                {/* Rating */}
                <div className="mb-3">
                  <label className="form-label fw-bold">Your Rating</label>
                  <select 
                    className="form-select"
                    name="rating"
                    value={formData.rating}
                    onChange={handleChange}
                  >
                    <option value="5">⭐⭐⭐⭐⭐ (5/5) - Excellent</option>
                    <option value="4">⭐⭐⭐⭐ (4/5) - Very Good</option>
                    <option value="3">⭐⭐⭐ (3/5) - Good</option>
                    <option value="2">⭐⭐ (2/5) - Poor</option>
                    <option value="1">⭐ (1/5) - Very Poor</option>
                  </select>
                </div>

                {/* Comment */}
                <div className="mb-4">
                  <label htmlFor="comment" className="form-label fw-bold">
                    Your Review
                  </label>
                  <textarea
                    className="form-control"
                    id="comment"
                    name="comment"
                    rows="5"
                    value={formData.comment}
                    onChange={handleChange}
                    placeholder="Share your thoughts about this movie... What did you like or dislike? How was the acting, story, and overall experience?"
                    required
                  />
                  <div className="form-text">
                    Write a detailed review to help other users.
                  </div>
                </div>

                {/* Buttons */}
                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-success"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Submitting...
                      </>
                    ) : (
                      '✅ Submit Review'
                    )}
                  </button>
                  
                  <Link 
                    to={`/movie/${movieId}`}
                    className="btn btn-outline-secondary"
                  >
                    ↩️ Cancel
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddReview;