import React, { useState, useEffect } from 'react';
import { MapPin, Menu, X, ArrowRight, Navigation, Hotel, MessageSquare, PieChart, Search, Upload, DollarSign, Star, Bus, Train, Plus, Trash2, Mail, Lock, User, Eye, EyeOff, Bot } from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import ExpenseTracker from './expensetracker';
import Translator from './Translator';
import RouteNavigator from './RouteNavigator';
import AccommodationFinder from './AccommodationFinder';
import Chatbot from './Chatbot';


export default function SmartCityCompanion() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [routeFrom, setRouteFrom] = useState('');
  const [routeTo, setRouteTo] = useState('');
  const [routeResults, setRouteResults] = useState(null);
  const [accommodationCity, setAccommodationCity] = useState('');
  const [accommodationType, setAccommodationType] = useState('all');
  const [maxBudget, setMaxBudget] = useState(10000);
  const [accommodations, setAccommodations] = useState([]);
  const [translationText, setTranslationText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [targetLang, setTargetLang] = useState('en');
  const [expenses, setExpenses] = useState([]);
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Food');
  const [expenseDescription, setExpenseDescription] = useState('');
  const [smsText, setSmsText] = useState('');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogin = async (e) => {
  e.preventDefault();

  if (!loginEmail || !loginPassword) {
    alert("Enter email and password");
    return;
  }

  const res = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: loginEmail,
      password: loginPassword,
    }),
  });

  const data = await res.json();
  console.log(data);

  if (data.token) {
    localStorage.setItem("token", data.token);
    alert("Login successful!");

    setIsLoggedIn(true);
    setCurrentPage("home");
  } else {
    alert(data.msg);
  }
};


  const handleSignup = async (e) => {
  e.preventDefault();

  if (!signupName || !signupEmail || !signupPassword) {
    alert("Please fill all fields");
    return;
  }

  const res = await fetch("http://localhost:5000/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: signupName,
      email: signupEmail,
      password: signupPassword,
    }),
  });

  const data = await res.json();
  console.log(data);

  if (data.msg === "User registered successfully") {
    alert("Signup successful!");
    setIsLoggedIn(true);
    setCurrentPage("home");
  } else {
    alert(data.msg);
  }
};


  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoginEmail('');
    setLoginPassword('');
    setCurrentPage('home');
  };

  const searchRoute = () => {
    if (!routeFrom || !routeTo) return;
    const mockRoutes = [
      { mode: 'Metro', duration: '25 mins', cost: '₹40', steps: ['Board Metro at ' + routeFrom, 'Travel on Blue Line', 'Alight at ' + routeTo], icon: Train },
      { mode: 'Bus', duration: '35 mins', cost: '₹20', steps: ['Board Bus 45', 'Transfer at Central', 'Alight at ' + routeTo], icon: Bus }
    ];
    setRouteResults(mockRoutes);
  };

  const searchAccommodation = () => {
    if (!accommodationCity) return;
    const mockAccommodations = [
      { id: 1, name: 'Cozy PG for Students', type: 'PG', price: 6000, rating: 4.5, location: 'Near University', amenities: ['WiFi', 'Meals'], verified: true },
      { id: 2, name: 'Budget Hotel', type: 'Hotel', price: 1200, rating: 4.2, location: 'City Center', amenities: ['WiFi', 'AC'], verified: true }
    ];
    const filtered = mockAccommodations.filter(acc => 
      (accommodationType === 'all' || acc.type === accommodationType) &&
      (acc.type === 'Hotel' ? acc.price <= maxBudget / 30 : acc.price <= maxBudget)
    );
    setAccommodations(filtered);
  };

  const translateText = () => {
    if (!translationText) return;
    setTranslatedText('Translated: ' + translationText);
  };

 const token = localStorage.getItem('token');


  if (!isLoggedIn) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light position-relative overflow-hidden">
        <div className="position-absolute w-100 h-100" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', clipPath: 'ellipse(120% 100% at 50% 0%)' }}></div>
        <div className="container position-relative" style={{ zIndex: 10 }}>
          <div className="row justify-content-center">
            <div className="col-md-10 col-lg-8 col-xl-6">
              <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
                <div className="row g-0">
                  <div className="col-md-5 bg-primary text-white p-5 d-flex flex-column justify-content-center">
                    <MapPin size={48} className="mb-4" />
                    <h2 className="fw-bold mb-3">Smart City Companion</h2>
                    <p className="mb-4 opacity-75">Your complete urban living solution for navigation, accommodation, translation, and budget management.</p>
                  </div>
                  <div className="col-md-7 p-5">
                    <div className="text-center mb-4">
                      <h3 className="fw-bold mb-2">{isSignup ? 'Create Account' : 'Welcome Back'}</h3>
                      <p className="text-muted">{isSignup ? 'Sign up to get started' : 'Login to your account'}</p>
                    </div>
                    <form onSubmit={isSignup ? handleSignup : handleLogin}>
                      {isSignup && (
                        <div className="mb-3">
                          <label className="form-label fw-semibold">Full Name</label>
                          <div className="input-group">
                            <span className="input-group-text bg-light border-end-0"><User size={18} /></span>
                            <input type="text" className="form-control border-start-0" placeholder="Enter your name" value={signupName} onChange={(e) => setSignupName(e.target.value)} required />
                          </div>
                        </div>
                      )}
                      <div className="mb-3">
                        <label className="form-label fw-semibold">Email Address</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0"><Mail size={18} /></span>
                          <input type="email" className="form-control border-start-0" placeholder="Enter your email" value={isSignup ? signupEmail : loginEmail} onChange={(e) => isSignup ? setSignupEmail(e.target.value) : setLoginEmail(e.target.value)} required />
                        </div>
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">Password</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0"><Lock size={18} /></span>
                          <input type={showPassword ? "text" : "password"} className="form-control border-start-0 border-end-0" placeholder="Enter password" value={isSignup ? signupPassword : loginPassword} onChange={(e) => isSignup ? setSignupPassword(e.target.value) : setLoginPassword(e.target.value)} required />
                          <button type="button" className="btn btn-light border border-start-0" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                        </div>
                      </div>
                      <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold mb-3">{isSignup ? 'Sign Up' : 'Login'}</button>
                      <div className="text-center">
                        <span className="text-muted small">{isSignup ? 'Already have an account?' : "Don't have an account?"} <button type="button" className="btn btn-link text-primary p-0 small" onClick={() => setIsSignup(!isSignup)}>{isSignup ? 'Login' : 'Sign Up'}</button></span>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100">
      <nav className={`navbar navbar-expand-lg fixed-top ${scrolled || currentPage !== 'home' ? 'navbar-light bg-white shadow-sm' : 'navbar-dark'}`}>
        <div className="container-fluid px-4">
          <button className="navbar-brand btn btn-link text-decoration-none d-flex align-items-center p-0 border-0" onClick={() => setCurrentPage('home')}>
            <MapPin className={`me-2 ${scrolled || currentPage !== 'home' ? 'text-primary' : 'text-white'}`} size={32} />
            <span className={`h5 mb-0 fw-bold ${scrolled || currentPage !== 'home' ? 'text-dark' : 'text-white'}`}>Smart City</span>
          </button>
          <button className="navbar-toggler" type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>{mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}</button>
          <div className={`collapse navbar-collapse ${mobileMenuOpen ? 'show' : ''}`}>
            <ul className="navbar-nav ms-auto gap-2">
              <li className="nav-item"><button onClick={() => { setCurrentPage('routes'); setMobileMenuOpen(false); }} className={`nav-link btn btn-link ${scrolled || currentPage !== 'home' ? 'text-dark' : 'text-white'}`}>Routes</button></li>
              <li className="nav-item"><button onClick={() => { setCurrentPage('accommodation'); setMobileMenuOpen(false); }} className={`nav-link btn btn-link ${scrolled || currentPage !== 'home' ? 'text-dark' : 'text-white'}`}>Stay</button></li>
              <li className="nav-item"><button onClick={() => { setCurrentPage('translate'); setMobileMenuOpen(false); }} className={`nav-link btn btn-link ${scrolled || currentPage !== 'home' ? 'text-dark' : 'text-white'}`}>Translate</button></li>
              <li className="nav-item"><button onClick={() => { setCurrentPage('budget'); setMobileMenuOpen(false); }} className={`nav-link btn btn-link ${scrolled || currentPage !== 'home' ? 'text-dark' : 'text-white'}`}>Budget</button></li>
              <li className="nav-item"><button onClick={() => { setCurrentPage('chatbot'); setMobileMenuOpen(false); }} className={`nav-link btn btn-link ${scrolled || currentPage !== 'home' ? 'text-dark' : 'text-white'}`}>Assistant</button></li>
              <li className="nav-item"><button onClick={handleLogout} className="btn btn-outline-danger btn-sm">Logout</button></li>
            </ul>
          </div>
        </div>
      </nav>

      {currentPage === 'home' && (
        <div>
          <div className="text-white" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', paddingTop: '8rem', paddingBottom: '6rem' }}>
            <div className="container">
              <div className="row justify-content-center text-center">
                <div className="col-lg-8">
                  <h1 className="display-3 fw-bold mb-4">Your Gateway to Smart Urban Living</h1>
                  <p className="lead mb-5">Navigate, Stay, Communicate, and Budget</p>
                  <button onClick={() => setCurrentPage('routes')} className="btn btn-light btn-lg rounded-pill px-5">Get Started <ArrowRight className="ms-2" size={20} /></button>
                </div>
              </div>
            </div>
          </div>
          <div className="py-5 bg-light">
            <div className="container py-5">
              <div className="text-center mb-5">
                <h2 className="display-5 fw-bold mb-3">Everything You Need</h2>
              </div>
              <div className="row g-4">
                {[
                  { icon: Navigation, title: 'Route Navigator', page: 'routes' },
                  { icon: Hotel, title: 'Accommodation', page: 'accommodation' },
                  { icon: MessageSquare, title: 'Translation', page: 'translate' },
                  { icon: PieChart, title: 'Budget Tracker', page: 'budget' },
                  { icon: Bot, title: 'AI Assistant', page: 'chatbot' }
                ].map((f, i) => {
                  const Icon = f.icon;
                  return (
                    <div key={i} className={`col-md-6 ${i === 4 ? 'col-lg-12' : 'col-lg-3'}`}>
                      <div onClick={() => setCurrentPage(f.page)} className="card border-0 shadow-sm rounded-4 p-4 text-center" style={{ cursor: 'pointer' }}>
                        <Icon className="text-primary mb-3 mx-auto" size={48} />
                        <h3 className="h5 fw-bold">{f.title}</h3>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {currentPage === 'routes' && <RouteNavigator />}

      {currentPage === 'accommodation' && <AccommodationFinder />}

      {currentPage === 'accommodation_old' && (
        <div className="bg-light py-5" style={{ paddingTop: '6rem', minHeight: '100vh' }}>
          <div className="container">
            <div className="text-center mb-5">
              <Hotel className="text-success mx-auto mb-3" size={64} />
              <h1 className="display-5 fw-bold">Accommodation Finder</h1>
            </div>
            <div className="row justify-content-center">
              <div className="col-lg-10">
                <div className="card shadow-lg rounded-4 mb-4">
                  <div className="card-body p-5">
                    <div className="row g-4">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">City</label>
                        <input type="text" value={accommodationCity} onChange={(e) => setAccommodationCity(e.target.value)} placeholder="City name" className="form-control form-control-lg" />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Type</label>
                        <select value={accommodationType} onChange={(e) => setAccommodationType(e.target.value)} className="form-select form-select-lg">
                          <option value="all">All Types</option>
                          <option value="PG">PG</option>
                          <option value="Room">Room</option>
                          <option value="Hotel">Hotel</option>
                        </select>
                      </div>
                    </div>
                    <button onClick={searchAccommodation} className="btn btn-success btn-lg w-100 mt-4"><Search className="me-2" size={20} />Search</button>
                  </div>
                </div>
                <div className="row g-4">
                  {accommodations.map((acc) => (
                    <div key={acc.id} className="col-md-6">
                      <div className="card shadow-sm rounded-3">
                        <div className="card-body p-4">
                          <h3 className="h5 fw-bold mb-2">{acc.name}</h3>
                          <p className="text-muted">{acc.location}</p>
                          <div className="h4 fw-bold text-success">₹{acc.price}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentPage === 'translate' && <Translator />}
      {currentPage === 'budget' && <ExpenseTracker />}
      {currentPage === 'chatbot' && <Chatbot />}
      
    </div>
  );
}