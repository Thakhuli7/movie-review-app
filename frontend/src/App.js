import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.css';
import './App.css';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Search from './pages/Search';
import MovieDetail from './pages/MovieDetail';
import MyReviews from './pages/MyReviews';
import AddReview from './pages/AddReview';
import Trending from './pages/Trending';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <div className="container mt-4">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/trending" element={<Trending />} />
            <Route path="/movie/:id" element={<MovieDetail />} />
            <Route path="/my-reviews" element={<MyReviews />} />
            <Route path="/add-review/:movieId" element={<AddReview />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;