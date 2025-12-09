import React, { useState } from 'react';
import '../styles/ComparisonCard.css';

interface ComparisonCardProps {
  selectedCrypto: 'LINEA' | 'DEEP' | 'SUI';
  onCompare?: (data: any) => void;
}

const ComparisonCard: React.FC<ComparisonCardProps> = ({ selectedCrypto, onCompare }) => {
  const [compareWith, setCompareWith] = useState('bitcoin');
  const [currency, setCurrency] = useState('USD');
  const [loading, setLoading] = useState(false);
  const [comparisonData, setComparisonData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const popularCryptos = [
    { value: 'bitcoin', label: 'Bitcoin (BTC)' },
    { value: 'ethereum', label: 'Ethereum (ETH)' },
    { value: 'cardano', label: 'Cardano (ADA)' },
    { value: 'solana', label: 'Solana (SOL)' },
    { value: 'ripple', label: 'Ripple (XRP)' },
    { value: 'polkadot', label: 'Polkadot (DOT)' },
  ];

  const handleCompare = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/compare?baseCrypto=${selectedCrypto}&compareWith=${compareWith}&currency=${currency}`
      );
      const result = await response.json();

      if (result.success) {
        try {
          const dataMatch = result.response.match(/\{[\s\S]*\}/);
          if (dataMatch) {
            const parsedData = JSON.parse(dataMatch[0]);
            setComparisonData(parsedData);
            if (onCompare) onCompare(parsedData);
          } else {
            setError(result.response);
          }
        } catch {
          setError(result.response);
        }
      } else {
        setError(result.error || 'Failed to compare');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number | undefined, decimals: number = 2) => {
    if (num === undefined || num === null) return 'N/A';
    return num.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };

  return (
    <div className="comparison-card card fade-in">
      <h2 className="card-title">🔄 Compare {selectedCrypto}</h2>

      <div className="comparison-controls">
        <div className="control-group">
          <label htmlFor="compareWith">Compare with:</label>
          <select
            id="compareWith"
            value={compareWith}
            onChange={(e) => setCompareWith(e.target.value)}
            disabled={loading}
          >
            {popularCryptos.map((crypto) => (
              <option key={crypto.value} value={crypto.value}>
                {crypto.label}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="compareCurrency">Currency:</label>
          <select
            id="compareCurrency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            disabled={loading}
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleCompare}
          disabled={loading}
        >
          {loading ? <div className="spinner" /> : 'Compare'}
        </button>
      </div>

      {error && !comparisonData && (
        <div className="error-message">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {comparisonData && (
        <div className="comparison-results">
          <div className="comparison-grid">
            <div className="crypto-section">
              <h3 className="crypto-name">{comparisonData.base?.symbol || selectedCrypto}</h3>
              <div className="crypto-stats">
                <div className="stat-item">
                  <span className="stat-label">Price</span>
                  <span className="stat-value">
                    {comparisonData.currency} {formatNumber(comparisonData.base?.price, 6)}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Market Cap</span>
                  <span className="stat-value">
                    {comparisonData.currency} {formatNumber(comparisonData.base?.marketCap, 0)}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">24h Volume</span>
                  <span className="stat-value">
                    {comparisonData.currency} {formatNumber(comparisonData.base?.volume24h, 0)}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">24h Change</span>
                  <span className={`stat-value ${comparisonData.base?.change24h >= 0 ? 'positive' : 'negative'}`}>
                    {comparisonData.base?.change24h >= 0 ? '▲' : '▼'} {Math.abs(comparisonData.base?.change24h || 0).toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="vs-divider">
              <span>VS</span>
            </div>

            <div className="crypto-section">
              <h3 className="crypto-name">{comparisonData.comparison?.symbol}</h3>
              <div className="crypto-stats">
                <div className="stat-item">
                  <span className="stat-label">Price</span>
                  <span className="stat-value">
                    {comparisonData.currency} {formatNumber(comparisonData.comparison?.price, 6)}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Market Cap</span>
                  <span className="stat-value">
                    {comparisonData.currency} {formatNumber(comparisonData.comparison?.marketCap, 0)}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">24h Volume</span>
                  <span className="stat-value">
                    {comparisonData.currency} {formatNumber(comparisonData.comparison?.volume24h, 0)}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">24h Change</span>
                  <span className={`stat-value ${comparisonData.comparison?.change24h >= 0 ? 'positive' : 'negative'}`}>
                    {comparisonData.comparison?.change24h >= 0 ? '▲' : '▼'} {Math.abs(comparisonData.comparison?.change24h || 0).toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {comparisonData.ratio && (
            <div className="ratio-info">
              <div className="ratio-item">
                <span>1 {comparisonData.comparison?.symbol} = {formatNumber(comparisonData.ratio.oneComparisonInBase, 4)} {selectedCrypto}</span>
              </div>
              <div className="ratio-item">
                <span>1 {selectedCrypto} = {formatNumber(comparisonData.ratio.oneBaseInComparison, 8)} {comparisonData.comparison?.symbol}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ComparisonCard;
