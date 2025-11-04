import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ rating: 5, comment: '' });

  // Get consistent user ID
  const getUserId = () => {
    let userId = localStorage.getItem('userId');
    if (!userId) {
      userId = 'user_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('userId', userId);
    }
    return userId;
  };

  const fetchMyReviews = async () => {
    try {
      setLoading(true);
      const userId = getUserId();
      const response = await axios.get(`${API_BASE_URL}/api/reviews/user/${userId}`);
      
      if (response.data.success) {
        setReviews(response.data.reviews || []);
      }
    } catch (error) {
      console.error('Failed to load reviews:', error);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReviews();
  }, []);

  // DELETE REVIEW - WORKING
  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        const response = await axios.delete(`${API_BASE_URL}/api/reviews/${reviewId}`);
        if (response.data.success) {
          setReviews(reviews.filter(review => review.id !== reviewId));
          alert('✅ Review deleted successfully!');
        }
      } catch (error) {
        console.error('Delete failed:', error);
        alert('❌ Failed to delete review');
      }
    }
  };

  // EDIT REVIEW - WORKING
  const startEdit = (review) => {
    setEditingId(review.id);
    setEditForm({ rating: review.rating, comment: review.comment });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ rating: 5, comment: '' });
  };

  const handleEditReview = async (reviewId) => {
    try {
      if (!editForm.comment.trim()) {
        alert('Please write a review comment');
        return;
      }

      const response = await axios.put(`${API_BASE_URL}/api/reviews/${reviewId}`, {
        rating: editForm.rating,
        comment: editForm.comment
      });

      if (response.data.success) {
        // Update local state
        setReviews(reviews.map(review => 
          review.id === reviewId 
            ? { ...review, rating: editForm.rating, comment: editForm.comment }
            : review
        ));
        setEditingId(null);
        alert('✅ Review updated successfully!');
      }
    } catch (error) {
      console.error('Update failed:', error);
      alert('❌ Failed to update review');
    }
  };

  const renderStars = (rating) => {
    return '⭐'.repeat(rating) + ` (${rating}/5)`;
  };

  if (loading) {
    return (
      <div className="container mt-4 text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading your reviews...</p>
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
        <Link to="/search" className="btn btn-primary">
          🎬 Find Movies to Review
        </Link>
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-5">
          <div style={{ fontSize: '4rem' }}>📝</div>
          <h4 className="mt-3">No Reviews Yet</h4>
          <p className="text-muted">
            Start sharing your thoughts on movies! Search for a movie and write your first review.
          </p>
          <Link to="/search" className="btn btn-primary btn-lg mt-3">
            🎬 Find Movies to Review
          </Link>
        </div>
      ) : (
        <div className="row">
          {reviews.map(review => (
            <div key={review.id} className="col-md-6 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">
                    <Link to={`/movie/${review.movieId}`} className="text-decoration-none">
                      {review.movieTitle}
                    </Link>
                  </h5>
                  
                  {editingId === review.id ? (
                    // EDIT MODE
                    <div>
                      <div className="mb-3">
                        <label className="form-label">Rating</label>
                        <select 
                          className="form-select"
                          value={editForm.rating}
                          onChange={(e) => setEditForm({...editForm, rating: parseInt(e.target.value)})}
                        >
                          <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                          <option value="4">⭐⭐⭐⭐ (4/5)</option>
                          <option value="3">⭐⭐⭐ (3/5)</option>
                          <option value="2">⭐⭐ (2/5)</option>
                          <option value="1">⭐ (1/5)</option>
                        </select>
                      </div>
                      
                      <div className="mb-3">
                        <label className="form-label">Review</label>
                        <textarea
                          className="form-control"
                          rows="3"
                          value={editForm.comment}
                          onChange={(e) => setEditForm({...editForm, comment: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div className="d-flex gap-2">
                        <button 
                          onClick={() => handleEditReview(review.id)}
                          className="btn btn-success btn-sm"
                        >
                          💾 Save
                        </button>
                        <button 
                          onClick={cancelEdit}
                          className="btn btn-secondary btn-sm"
                        >
                          ❌ Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    // VIEW MODE
                    <div>
                      <div className="mb-2">
                        {renderStars(review.rating)}
                      </div>
                      <p className="card-text">{review.comment}</p>
                      <small className="text-muted">
                        By {review.userName} • {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Recent'}
                      </small>
                      
                      <div className="mt-3 d-flex gap-2">
                        <button 
                          onClick={() => startEdit(review)}
                          className="btn btn-warning btn-sm"
                        >
                          ✏️ Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteReview(review.id)}
                          className="btn btn-danger btn-sm"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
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