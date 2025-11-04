const express = require('express');
const { db, admin } = require('../config/firebase');

const router = express.Router();

// Create review - ENHANCED VERSION
router.post('/', async (req, res) => {
  try {
    console.log('📝 Received review request:', req.body);
    
    const { movieId, userId, userName, rating, comment, movieTitle, moviePoster } = req.body;

    // Enhanced validation
    if (!movieId) {
      return res.status(400).json({
        success: false,
        error: 'Movie ID is required'
      });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        error: 'Valid rating between 1 and 5 is required'
      });
    }

    if (!comment || comment.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Review comment is required'
      });
    }

    // Generate user data if not provided
    const userData = {
      userId: userId || 'user_' + Math.random().toString(36).substr(2, 9),
      userName: userName || 'Anonymous User'
    };

    const reviewRef = db.collection('reviews').doc();
    const reviewData = {
      id: reviewRef.id,
      movieId: movieId.trim(),
      userId: userData.userId,
      userName: userData.userName,
      rating: parseInt(rating),
      comment: comment.trim(),
      movieTitle: movieTitle || 'Unknown Movie',
      moviePoster: moviePoster || null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    console.log('💾 Saving review to Firestore:', reviewData);

    // Save to Firestore with timeout
    await Promise.race([
      reviewRef.set(reviewData),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Firestore timeout')), 10000)
      )
    ]);

    console.log('✅ Review saved successfully');

    res.json({
      success: true,
      message: 'Review added successfully!',
      review: reviewData
    });

  } catch (error) {
    console.error('❌ Review creation error:', error);
    
    // Specific error handling
    if (error.code === 'PERMISSION_DENIED') {
      return res.status(403).json({
        success: false,
        error: 'Database permission denied. Check Firestore rules.'
      });
    } else if (error.message === 'Firestore timeout') {
      return res.status(408).json({
        success: false,
        error: 'Database timeout. Please try again.'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to add review: ' + error.message
      });
    }
  }
});

// Get reviews for a movie
router.get('/movie/:movieId', async (req, res) => {
  try {
    const { movieId } = req.params;
    const snapshot = await db.collection('reviews')
      .where('movieId', '==', movieId)
      .orderBy('createdAt', 'desc')
      .get();

    const reviews = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json({
      success: true,
      reviews: reviews,
      totalReviews: reviews.length
    });
  } catch (error) {
    console.log('Get reviews error:', error.message);
    res.status(500).json({
      success: false,
      reviews: [],
      error: 'Failed to load reviews'
    });
  }
});

// Get reviews by user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const snapshot = await db.collection('reviews')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    const reviews = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json({
      success: true,
      reviews: reviews,
      totalReviews: reviews.length
    });
  } catch (error) {
    console.log('Get user reviews error:', error.message);
    res.status(500).json({
      success: false,
      reviews: [],
      error: 'Failed to load user reviews'
    });
  }
});

// Update review
router.put('/:reviewId', async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({
        success: false,
        error: 'Rating and comment are required'
      });
    }

    await db.collection('reviews').doc(reviewId).update({
      rating: parseInt(rating),
      comment: comment.trim(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json({
      success: true,
      message: 'Review updated successfully!'
    });
  } catch (error) {
    console.log('Update review error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update review'
    });
  }
});

// Delete review
router.delete('/:reviewId', async (req, res) => {
  try {
    const { reviewId } = req.params;

    await db.collection('reviews').doc(reviewId).delete();

    res.json({
      success: true,
      message: 'Review deleted successfully!'
    });
  } catch (error) {
    console.log('Delete review error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete review'
    });
  }
});

module.exports = router;