import React, { useState } from 'react';
import { Globe, ArrowRight, Copy, Check, Volume2, X } from 'lucide-react';

const Translator = () => {
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('ta');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const languages = [
    { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
    { code: 'mr', name: 'Marathi', native: 'मराठी' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা' },
    { code: 'fr', name: 'French', native: 'Français' },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు' }
  ];

  const translateText = async () => {
    if (!inputText.trim()) {
      setError('Please enter text to translate');
      return;
    }

    setLoading(true);
    setError('');
    setTranslatedText('');

    try {
      // Using MyMemory Translation API (Free, no API key required)
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(inputText)}&langpair=en|${targetLanguage}`
      );
      
      const data = await response.json();
      
      if (data.responseStatus === 200 && data.responseData) {
        setTranslatedText(data.responseData.translatedText);
      } else {
        setError('Translation failed. Please try again.');
      }
    } catch (err) {
      setError('Error connecting to translation service');
      console.error('Translation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = (text, lang) => {
    if (!text || !text.trim()) {
      return;
    }

    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      setIsSpeaking(true);
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Set language code
      const languageMap = {
        'ta': 'ta-IN',
        'hi': 'hi-IN',
        'mr': 'mr-IN',
        'bn': 'bn-IN',
        'fr': 'fr-FR',
        'kn': 'kn-IN',
        'te': 'te-IN',
        'en': 'en-US'
      };
      
      utterance.lang = languageMap[lang] || 'en-US';
      
      // Speech settings
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      // Error handling
      utterance.onerror = (event) => {
        console.error('Speech error:', event);
        setIsSpeaking(false);
        if (event.error !== 'interrupted' && event.error !== 'canceled') {
          alert(`Text-to-speech failed: ${event.error}. This language may not be supported on your device/browser.`);
        }
      };
      
      utterance.onend = () => {
        console.log('Speech finished');
        setIsSpeaking(false);
      };

      utterance.onstart = () => {
        console.log('Speech started');
      };
      
      // Fallback timeout to reset state if speech doesn't start
      const timeout = setTimeout(() => {
        if (isSpeaking) {
          console.log('Speech timeout - resetting state');
          setIsSpeaking(false);
          window.speechSynthesis.cancel();
        }
      }, 100);
      
      // Speak
      try {
        window.speechSynthesis.speak(utterance);
        clearTimeout(timeout);
      } catch (error) {
        console.error('Speech synthesis error:', error);
        setIsSpeaking(false);
        clearTimeout(timeout);
        alert('Text-to-speech failed. Please try again.');
      }
    } else {
      alert('Text-to-speech is not supported in your browser.');
    }
  };

  const clearAll = () => {
    setInputText('');
    setTranslatedText('');
    setError('');
  };

  return (
    <>
      <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" 
        rel="stylesheet"
      />
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        
        body {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          position: relative;
          overflow-x: hidden;
        }
        
        body::before {
          content: '';
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: 
            radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%);
          pointer-events: none;
          z-index: 0;
        }
        .translator-card {
          background: rgba(255, 255, 255, 0.98);
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          border: none;
          backdrop-filter: blur(10px);
          position: relative;
          z-index: 1;
        }
        .text-area {
          border: 2px solid #e0e0e0;
          border-radius: 15px;
          padding: 20px;
          font-size: 16px;
          transition: all 0.3s ease;
          min-height: 200px;
          resize: vertical;
        }
        .text-area:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.25rem rgba(102, 126, 234, 0.25);
          outline: none;
        }
        .output-area {
          background: #f8f9fa;
          border: 2px solid #e0e0e0;
          border-radius: 15px;
          padding: 20px;
          min-height: 200px;
          font-size: 16px;
          position: relative;
        }
        .btn-translate {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 15px;
          padding: 15px 40px;
          font-weight: 600;
          color: white;
          transition: all 0.3s ease;
          font-size: 18px;
        }
        .btn-translate:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
        }
        .btn-translate:disabled {
          opacity: 0.6;
          transform: none;
        }
        .language-select {
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          padding: 12px 20px;
          font-size: 16px;
          font-weight: 600;
          transition: all 0.3s ease;
        }
        .language-select:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.25rem rgba(102, 126, 234, 0.25);
        }
        .icon-btn {
          background: transparent;
          border: 2px solid #667eea;
          color: #667eea;
          border-radius: 10px;
          padding: 8px 12px;
          transition: all 0.3s ease;
        }
        .icon-btn:hover {
          background: #667eea;
          color: white;
        }
        .char-count {
          font-size: 12px;
          color: #6c757d;
          position: absolute;
          bottom: 10px;
          right: 15px;
        }
        .divider {
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 20px 0;
        }
        .divider-line {
          flex: 1;
          height: 2px;
          background: linear-gradient(to right, transparent, #667eea, transparent);
        }
        .alert-custom {
          border-radius: 12px;
          border: none;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
        }
      `}</style>

      <div className="container py-4 py-md-5">
        <div className="text-center mb-5">
          {/* Attractive Illustration */}
          <div className="mb-4">
            <img 
              src="https://cdni.iconscout.com/illustration/premium/thumb/language-translation-illustration-download-in-svg-png-gif-file-formats--translator-app-mobile-application-pack-design-development-illustrations-6430773.png?f=webp" 
              alt="Translation Illustration" 
              style={{
                maxWidth: '350px',
                width: '100%',
                height: 'auto',
                filter: 'drop-shadow(0 10px 30px rgba(0, 0, 0, 0.2))',
                animation: 'float 3s ease-in-out infinite'
              }}
            />
          </div>
          <h1 className="display-4 fw-bold text-white mb-2">
            Language Translator
          </h1>
          <p className="lead text-white opacity-75">
            Translate English to multiple languages
          </p>
        </div>

        {error && (
          <div className="alert alert-danger alert-custom d-flex align-items-center mb-4" role="alert">
            <X size={20} className="me-2" />
            <div>{error}</div>
          </div>
        )}

        <div className="card translator-card">
          <div className="card-body p-4 p-md-5">
            <div className="row g-4">
              {/* Input Section */}
              <div className="col-lg-5">
                <div className="mb-3">
                  <label className="form-label fw-bold d-flex align-items-center">
                    <span className="badge bg-primary me-2">FROM</span>
                    English
                  </label>
                  <div className="position-relative">
                    <textarea
                      className="form-control text-area"
                      placeholder="Enter text to translate..."
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      maxLength={5000}
                      disabled={loading}
                    />
                    <span className="char-count">
                      {inputText.length} / 5000
                    </span>
                  </div>
                  <div className="mt-3">
                    <button
                      className="btn icon-btn me-2"
                      onClick={clearAll}
                      disabled={loading || !inputText}
                    >
                      <X size={18} className="me-1" />
                      Clear
                    </button>
                    {inputText && (
                      <button
                        className="btn icon-btn"
                        onClick={() => handleSpeak(inputText, 'en')}
                        disabled={loading}
                      >
                        <Volume2 size={18} className="me-1" />
                        Listen
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Divider with Arrow */}
              <div className="col-lg-2 d-flex align-items-center justify-content-center">
                <div className="divider d-none d-lg-flex flex-column">
                  <ArrowRight size={40} className="text-primary mb-3" />
                  <button
                    className="btn btn-translate"
                    onClick={translateText}
                    disabled={loading || !inputText.trim()}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Translating...
                      </>
                    ) : (
                      'Translate'
                    )}
                  </button>
                </div>
                <div className="d-lg-none w-100">
                  <button
                    className="btn btn-translate w-100"
                    onClick={translateText}
                    disabled={loading || !inputText.trim()}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Translating...
                      </>
                    ) : (
                      <>
                        Translate <ArrowRight size={20} className="ms-2" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Output Section */}
              <div className="col-lg-5">
                <div className="mb-3">
                  <label className="form-label fw-bold d-flex align-items-center">
                    <span className="badge bg-success me-2">TO</span>
                    Select Language
                  </label>
                  <select
                    className="form-select language-select mb-3"
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    disabled={loading}
                  >
                    {languages.map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.name} ({lang.native})
                      </option>
                    ))}
                  </select>
                  <div className="output-area">
                    {loading ? (
                      <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Translating...</span>
                        </div>
                        <p className="mt-3 text-muted">Translating...</p>
                      </div>
                    ) : translatedText ? (
                      <>
                        <div className="mb-4" style={{ fontSize: '18px', lineHeight: '1.6' }}>
                          {translatedText}
                        </div>
                        <div className="d-flex gap-2">
                          <button
                            className="btn icon-btn"
                            onClick={handleCopy}
                          >
                            {copied ? (
                              <>
                                <Check size={18} className="me-1" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy size={18} className="me-1" />
                                Copy
                              </>
                            )}
                          </button>
                          <button
                            className="btn icon-btn"
                            onClick={() => handleSpeak(translatedText, targetLanguage)}
                            disabled={isSpeaking}
                          >
                            <Volume2 size={18} className="me-1" />
                            {isSpeaking ? 'Speaking...' : 'Listen'}
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-5 text-muted">
                        <Globe size={48} className="mb-3 opacity-25" />
                        <p>Translation will appear here</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Language Info */}
            <div className="mt-4 pt-4 border-top">
              <div className="row g-3">
                {languages.map(lang => (
                  <div key={lang.code} className="col-md-3 col-sm-6">
                    <div className={`card ${targetLanguage === lang.code ? 'border-primary' : ''}`}>
                      <div className="card-body text-center">
                        <h5 className="mb-1">{lang.name}</h5>
                        <p className="text-muted mb-0" style={{ fontSize: '20px' }}>{lang.native}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Info Card */}
        <div className="card translator-card mt-4">
          <div className="card-body p-4">
            <h5 className="card-title mb-3">ℹ️ About This Translator</h5>
            <ul className="mb-0">
              <li>Supports English to Tamil, Hindi, Marathi, Bengali, French, Kannada, and Telugu</li>
              <li>Uses MyMemory Translation API for accurate translations</li>
              <li>Maximum 5000 characters per translation</li>
              <li>Text-to-speech feature available for all languages</li>
              <li>Free to use </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default Translator;