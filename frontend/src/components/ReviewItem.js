import React, { useState } from 'react';
import { doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

const ReviewItem = ({ review, onReviewUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(review.content);
  const [editedRating, setEditedRating] = useState(review.rating);

  const handleEdit = async () => {
    try {
      const reviewRef = doc(db, 'reviews', review.id);
      await updateDoc(reviewRef, {
        content: editedContent,
        rating: editedRating,
        updatedAt: new Date()
      });
      setIsEditing(false);
      onReviewUpdate && onReviewUpdate();
    } catch (error) {
      console.error('Error updating review:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        const reviewRef = doc(db, 'reviews', review.id);
        await deleteDoc(reviewRef);
        onReviewUpdate && onReviewUpdate();
      } catch (error) {
        console.error('Error deleting review:', error);
      }
    }
  };

  const renderStars = (rating) => {
    return '⭐'.repeat(rating) + ` (${rating}/5)`;
  };

  const StarRating = ({ rating, onRatingChange }) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map(star => (
          <span
            key={star}
            onClick={() => onRatingChange(star)}
            style={{ 
              cursor: 'pointer', 
              fontSize: '24px',
              color: star <= rating ? '#ffc107' : '#e4e5e9'
            }}
          >
            ⭐
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="review-card">
      <h3>{review.movieTitle}</h3>
      
      {isEditing ? (
        <div className="edit-mode">
          <StarRating 
            rating={editedRating} 
            onRatingChange={setEditedRating} 
          />
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            rows="3"
            className="edit-textarea"
            placeholder="Write your review..."
          />
          <div className="edit-actions">
            <button onClick={handleEdit} className="save-btn">Save</button>
            <button onClick={() => {
              setIsEditing(false);
              setEditedContent(review.content);
              setEditedRating(review.rating);
            }} className="cancel-btn">Cancel</button>
          </div>
        </div>
      ) : (
        <div className="view-mode">
          <div className="rating">{renderStars(review.rating)}</div>
          <p className="review-content">{review.content}</p>
          <div className="review-meta">
            By {review.author} - {review.date}
          </div>
          <div className="review-actions">
            <button 
              onClick={() => setIsEditing(true)}
              className="edit-btn"
            >
              ✏️ Edit
            </button>
            <button 
              onClick={handleDelete}
              className="delete-btn"
            >
              🗑️ Delete
            </button>
          </div>
          {review.debug && (
            <div className="debug-info">
              <strong>Debug Information</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReviewItem;