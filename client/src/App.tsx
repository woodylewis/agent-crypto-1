import React, { useState } from 'react';
import PriceCard from './components/PriceCard';
import QueryInterface from './components/QueryInterface';
import ComparisonCard from './components/ComparisonCard';
import './App.css';

type CryptoType = 'LINEA' | 'DEEP' | 'SUI';

function App() {
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoType>('LINEA');

  React.useEffect(() => {
    // Check API health on mount
    fetch('/api/health')
      .then(res => res.json())
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'));
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <div className="header-content">
            <div className="logo-section">
              <h1 className="app-title">
                <span className="gradient-text">Crypto</span> Agent
              </h1>
              <p className="app-subtitle">
                AI-powered cryptocurrency information dashboard
              </p>
            </div>

            <div className="header-controls">
              <div className="crypto-selector">
                <label htmlFor="crypto-select">Select Crypto:</label>
                <select
                  id="crypto-select"
                  value={selectedCrypto}
                  onChange={(e) => setSelectedCrypto(e.target.value as CryptoType)}
                  className="crypto-select"
                >
                  <option value="LINEA">LINEA</option>
                  <option value="DEEP">DEEP</option>
                  <option value="SUI">SUI</option>
                </select>
              </div>

              <div className="status-section">
                <div className={`status-indicator ${apiStatus}`}>
                  <span className="status-dot"></span>
                  <span className="status-text">
                    {apiStatus === 'checking' && 'Checking...'}
                    {apiStatus === 'online' && 'API Online'}
                    {apiStatus === 'offline' && 'API Offline'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          {apiStatus === 'offline' ? (
            <div className="error-banner">
              <h2>⚠️ API Server Not Running</h2>
              <p>Please start the backend server:</p>
              <code>yarn server</code>
            </div>
          ) : (
            <>
              <section className="section">
                <QueryInterface selectedCrypto={selectedCrypto} />
              </section>

              <div className="grid-layout">
                <section className="section">
                  <PriceCard selectedCrypto={selectedCrypto} />
                </section>

                <section className="section">
                  <ComparisonCard selectedCrypto={selectedCrypto} />
                </section>
              </div>
            </>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>
            Powered by{' '}
            <a
              href="https://www.anthropic.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Claude Agent SDK
            </a>
            {' '}&{' '}
            <a
              href="https://www.coingecko.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              CoinGecko API
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
