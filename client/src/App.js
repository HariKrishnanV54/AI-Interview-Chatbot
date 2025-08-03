import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import Interview from './pages/Interview';
import Results from './pages/Results';
import './App.css';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="App">
          <Header />
          <main className="main-content">
            <ErrorBoundary>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/interview" element={<Interview />} />
                <Route path="/results" element={<Results />} />
              </Routes>
            </ErrorBoundary>
          </main>
          <footer className="app-footer">
            <p>&copy; 2024 AI Interview Assistant. Built with React & Groq AI.</p>
          </footer>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;