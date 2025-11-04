const express = require('express');
const axios = require('axios');
const { db } = require('../config/firebase');

const router = express.Router();

// OMDb API
const OMDB_API_KEY = '6c3a2d45';
const OMDB_BASE_URL = 'http://www.omdbapi.com/';

// Search movies
router.get('/search', async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.json({ 
        success: true,
        movies: [],
        message: 'Enter a movie title to search'
      });
    }

    console.log(`🔍 Searching for: "${query}"`);

    const response = await axios.get(
      `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(query)}&type=movie`
    );

    if (response.data.Response === 'False') {
      return res.json({
        success: true,
        movies: [],
        message: `No movies found for "${query}"`,
        suggestion: 'Try: avengers, batman, superman, titanic'
      });
    }

    const movies = response.data.Search.map(movie => ({
      id: movie.imdbID,
      title: movie.Title,
      year: movie.Year,
      poster: movie.Poster !== 'N/A' ? movie.Poster : null,
      type: movie.Type
    }));

    res.json({
      success: true,
      searchQuery: query,
      movies: movies,
      totalResults: movies.length,
      message: `Found ${movies.length} movies for "${query}"`
    });

  } catch (error) {
    console.log('Search error:', error.message);
    res.status(500).json({
      success: false,
      movies: [],
      error: 'Search failed. Try popular movie titles.'
    });
  }
});

// Get movie details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`🎬 Getting details for: ${id}`);

    const response = await axios.get(
      `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&i=${id}&plot=short`
    );

    if (response.data.Response === 'False') {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    const movie = {
      id: response.data.imdbID,
      title: response.data.Title,
      year: response.data.Year,
      poster: response.data.Poster !== 'N/A' ? response.data.Poster : null,
      rating: response.data.imdbRating !== 'N/A' ? response.data.imdbRating : 'No rating',
      overview: response.data.Plot !== 'N/A' ? response.data.Plot : 'No description available',
      runtime: response.data.Runtime !== 'N/A' ? response.data.Runtime : 'Unknown',
      genre: response.data.Genre !== 'N/A' ? response.data.Genre : 'Unknown',
      director: response.data.Director !== 'N/A' ? response.data.Director : 'Unknown',
      actors: response.data.Actors !== 'N/A' ? response.data.Actors : 'Unknown',
      released: response.data.Released !== 'N/A' ? response.data.Released : 'Unknown',
      imdbRating: response.data.imdbRating
    };

    // Get reviews from database
    let reviews = [];
    let averageRating = 0;

    try {
      const reviewsSnapshot = await db.collection('reviews')
        .where('movieId', '==', id)
        .orderBy('createdAt', 'desc')
        .get();

      reviews = reviewsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      if (reviews.length > 0) {
        const totalRatings = reviews.reduce((sum, review) => sum + review.rating, 0);
        averageRating = (totalRatings / reviews.length).toFixed(1);
      }
    } catch (dbError) {
      console.log('Database error:', dbError.message);
      reviews = [];
    }

    res.json({
      success: true,
      movie: movie,
      reviews: reviews,
      averageRating: parseFloat(averageRating),
      totalReviews: reviews.length,
      source: 'OMDb API'
    });

  } catch (error) {
    console.log('Movie details error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to load movie details'
    });
  }
});

// Get popular movies
router.get('/trending/popular', async (req, res) => {
  try {
    const popularTerms = ['avengers', 'batman', 'superman', 'spider', 'star wars'];
    const randomTerm = popularTerms[Math.floor(Math.random() * popularTerms.length)];

    const response = await axios.get(
      `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&s=${randomTerm}&type=movie`
    );

    let movies = [];
    if (response.data.Response === 'True') {
      movies = response.data.Search.slice(0, 8).map(movie => ({
        id: movie.imdbID,
        title: movie.Title,
        year: movie.Year,
        poster: movie.Poster !== 'N/A' ? movie.Poster : null
      }));
    }

    res.json({
      success: true,
      movies: movies,
      message: `Popular ${randomTerm} movies`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      movies: [],
      error: 'Failed to load trending movies'
    });
  }
});

module.exports = router;