import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingReview, setEditingReview] = useState(null);
  const [editForm, setEditForm] = useState({ rating: 5, comment: '' });
  const [actionLoading, setActionLoading] = useState(false);

  // Get consistent user ID
  const getUserId = () => {
    let userId = localStorage.getItem('userId');
    if (!userId) {
      userId = 'user_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('userId', userId);
    }
    return userId;
  };

  // Fetch user reviews
  const fetchMyReviews = async () => {
    try {
      setLoading(true);
      setError('');
      const userId = getUserId();
      console.log('🔄 Fetching reviews for user:', userId);
      
      const response = await axios.get(`${API_BASE_URL}/api/reviews/user/${userId}`);
      console.log('📦 Reviews response:', response.data);
      
      if (response.data.success) {
        setReviews(response.data.reviews || []);
        console.log(`✅ Loaded ${response.data.reviews.length} reviews`);
      } else {
        setError(response.data.error || 'No reviews found');
        setReviews([]);
      }
    } catch (error) {
      console.error('❌ Error fetching reviews:', error);
      if (error.response) {
        setError(`Server error: ${error.response.data.error || 'Failed to load reviews'}`);
      } else if (error.request) {
        setError('Cannot connect to server. Please make sure the backend is running on port 5000.');
      } else {
        setError('Unexpected error: ' + error.message);
      }
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReviews();
  }, []);

  // Delete review function
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      setActionLoading(true);
      console.log('🗑️ Deleting review:', reviewId);
      
      const response = await axios.delete(`${API_BASE_URL}/api/reviews/${reviewId}`);
      
      if (response.data.success) {
        // Remove from local state
        setReviews(reviews.filter(review => review.id !== reviewId));
        alert('✅ Review deleted successfully!');
      } else {
        alert('❌ Failed to delete review: ' + response.data.error);
      }
    } catch (error) {
      console.error('❌ Error deleting review:', error);
      if (error.response) {
        alert('❌ Failed to delete review: ' + (error.response.data.error || 'Server error'));
      } else if (error.request) {
        alert('❌ Cannot connect to server. Please check if backend is running.');
      } else {
        alert('❌ Unexpected error: ' + error.message);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Start editing a review
  const startEditReview = (review) => {
    setEditingReview(review);
    setEditForm({
      rating: review.rating,
      comment: review.comment
    });
  };

  // Cancel editing
  const cancelEditReview = () => {
    setEditingReview(null);
    setEditForm({ rating: 5, comment: '' });
  };

  // Submit edited review
  const handleEditReview = async (e) => {
    e.preventDefault();
    
    if (!editForm.comment.trim()) {
      alert('Please write a review comment');
      return;
    }

    try {
      setActionLoading(true);
      console.log('✏️ Updating review:', editingReview.id, editForm);
      
      const response = await axios.put(
        `${API_BASE_URL}/api/reviews/${editingReview.id}`,
        {
          rating: editForm.rating,
          comment: editForm.comment
        }
      );

      if (response.data.success) {
        // Update local state
        setReviews(reviews.map(review => 
          review.id === editingReview.id 
            ? { 
                ...review, 
                rating: editForm.rating, 
                comment: editForm.comment,
                updatedAt: new Date().toISOString()
              }
            : review
        ));
        setEditingReview(null);
        setEditForm({ rating: 5, comment: '' });
        alert('✅ Review updated successfully!');
      } else {
        alert('❌ Failed to update review: ' + response.data.error);
      }
    } catch (error) {
      console.error('❌ Error updating review:', error);
      if (error.response) {
        alert('❌ Failed to update review: ' + (error.response.data.error || 'Server error'));
      } else if (error.request) {
        alert('❌ Cannot connect to server. Please check if backend is running.');
      } else {
        alert('❌ Unexpected error: ' + error.message);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Render star rating
  const renderStars = (rating) => {
    return '⭐'.repeat(rating) + ` (${rating}/5)`;
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Recent';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Recent';
    }
  };

  if (loading) {
    return (
      <div className="container mt-4 text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading your reviews...</p>
        <p className="text-muted small">Fetching from database</p>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>⭐ My Reviews</h2>
          <p className="text-muted">
            {reviews.length === 0 
              ? "You haven't written any reviews yet." 
              : `You have written ${reviews.length} review${reviews.length === 1 ? '' : 's'}`}
          </p>
        </div>
        
        <div>
          <button className="btn btn-outline-primary me-2" onClick={fetchMyReviews} disabled={loading}>
            🔄 Refresh
          </button>
          <Link to="/search" className="btn btn-primary">
            🎬 Write More Reviews
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <h5>⚠️ Error Loading Reviews</h5>
          <p className="mb-3">{error}</p>
          <div>
            <strong>Quick Fixes:</strong>
            <ul className="mb-3">
              <li>Make sure backend server is running on port 5000</li>
              <li>Check if Firebase is properly configured</li>
              <li>Verify your internet connection</li>
            </ul>
            <button className="btn btn-primary me-2" onClick={fetchMyReviews} disabled={loading}>
              🔄 Try Again
            </button>
            <Link to="/search" className="btn btn-success">
              🎬 Search Movies
            </Link>
          </div>
        </div>
      )}

      {reviews.length === 0 && !error && (
        <div className="text-center py-5 bg-light rounded">
          <div style={{ fontSize: '4rem' }}>📝</div>
          <h4 className="mt-3">No Reviews Yet</h4>
          <p className="text-muted mb-4">
            Start sharing your thoughts on movies! Search for a movie and write your first review.
          </p>
          <Link to="/search" className="btn btn-primary btn-lg">
            🎬 Find Movies to Review
          </Link>
        </div>
      )}

      {reviews.length > 0 && (
        <div className="row">
          {reviews.map(review => (
            <div key={review.id} className="col-md-6 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h5 className="card-title mb-0">
                      <Link to={`/movie/${review.movieId}`} className="text-decoration-none">
                        {review.movieTitle}
                      </Link>
                    </h5>
                    {review.moviePoster && (
                      <img 
                        src={review.moviePoster} 
                        alt={review.movieTitle}
                        className="ms-3 rounded"
                        style={{ width: '50px', height: '75px', objectFit: 'cover' }}
                      />
                    )}
                  </div>
                  
                  {editingReview && editingReview.id === review.id ? (
                    <form onSubmit={handleEditReview}>
                      <div className="mb-3">
                        <label className="form-label fw-bold">Rating</label>
                        <select 
                          className="form-select"
                          value={editForm.rating}
                          onChange={(e) => setEditForm({...editForm, rating: parseInt(e.target.value)})}
                          disabled={actionLoading}
                        >
                          <option value="5">⭐⭐⭐⭐⭐ (5/5) - Excellent</option>
                          <option value="4">⭐⭐⭐⭐ (4/5) - Very Good</option>
                          <option value="3">⭐⭐⭐ (3/5) - Good</option>
                          <option value="2">⭐⭐ (2/5) - Poor</option>
                          <option value="1">⭐ (1/5) - Very Poor</option>
                        </select>
                      </div>
                      
                      <div className="mb-3">
                        <label className="form-label fw-bold">Your Review</label>
                        <textarea
                          className="form-control"
                          rows="4"
                          value={editForm.comment}
                          onChange={(e) => setEditForm({...editForm, comment: e.target.value})}
                          placeholder="Share your thoughts about this movie..."
                          disabled={actionLoading}
                          required
                        />
                      </div>
                      
                      <div className="d-flex gap-2">
                        <button 
                          type="submit" 
                          className="btn btn-success btn-sm"
                          disabled={actionLoading}
                        >
                          {actionLoading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" />
                              Saving...
                            </>
                          ) : (
                            '💾 Save Changes'
                          )}
                        </button>
                        <button 
                          type="button" 
                          className="btn btn-secondary btn-sm"
                          onClick={cancelEditReview}
                          disabled={actionLoading}
                        >
                          ❌ Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="mb-3">
                        <div className="rating-display fs-5">
                          {renderStars(review.rating)}
                        </div>
                      </div>
                      
                      <p className="card-text fs-6">{review.comment}</p>
                      
                      <div className="mt-3">
                        <small className="text-muted d-block">
                          <strong>By:</strong> {review.userName}
                        </small>
                        <small className="text-muted">
                          <strong>Posted:</strong> {formatDate(review.createdAt)}
                        </small>
                        {review.updatedAt && review.updatedAt !== review.createdAt && (
                          <small className="text-muted d-block">
                            <strong>Updated:</strong> {formatDate(review.updatedAt)}
                          </small>
                        )}
                      </div>
                      
                      <div className="mt-4 d-flex gap-2 flex-wrap">
                        <button 
                          onClick={() => startEditReview(review)}
                          className="btn btn-warning btn-sm"
                          disabled={actionLoading}
                        >
                          ✏️ Edit Review
                        </button>
                        <button 
                          onClick={() => handleDeleteReview(review.id)}
                          className="btn btn-danger btn-sm"
                          disabled={actionLoading}
                        >
                          {actionLoading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-1" />
                              Deleting...
                            </>
                          ) : (
                            '🗑️ Delete Review'
                          )}
                        </button>
                        <Link 
                          to={`/movie/${review.movieId}`}
                          className="btn btn-outline-primary btn-sm"
                        >
                          🎬 View Movie
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReviews;