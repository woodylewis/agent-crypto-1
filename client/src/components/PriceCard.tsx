import React, { useState, useEffect } from 'react';
import '../styles/PriceCard.css';

interface PriceData {
  symbol: string;
  currency: string;
  price: number;
  marketCap: number;
  volume24h: number;
  change24h: number;
}

interface PriceCardProps {
  selectedCrypto: 'LINEA' | 'DEEP' | 'SUI';
  onFetch?: (data: any) => void;
}

const PriceCard: React.FC<PriceCardProps> = ({ selectedCrypto, onFetch }) => {
  const [currency, setCurrency] = useState('USD');
  const [loading, setLoading] = useState(false);
  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Auto-fetch when crypto changes
  useEffect(() => {
    if (selectedCrypto) {
      fetchPrice();
    }
  }, [selectedCrypto]);

  const fetchPrice = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/price?crypto=${selectedCrypto}&currency=${currency}`);
      const result = await response.json();

      if (result.success) {
        // Try to parse JSON from the response text
        try {
          const dataMatch = result.response.match(/\{[\s\S]*\}/);
          if (dataMatch) {
            const parsedData = JSON.parse(dataMatch[0]);
            setPriceData(parsedData);
            if (onFetch) onFetch(parsedData);
          } else {
            // Fallback: display the response text
            setError(result.response);
          }
        } catch {
          setError(result.response);
        }
      } else {
        setError(result.error || 'Failed to fetch price');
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
    <div className="price-card card fade-in">
      <h2 className="card-title">💰 {selectedCrypto} Price</h2>

      <div className="currency-selector">
        <label htmlFor="currency">Currency:</label>
        <select
          id="currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          disabled={loading}
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="GBP">GBP</option>
          <option value="JPY">JPY</option>
          <option value="BTC">BTC</option>
          <option value="ETH">ETH</option>
        </select>
        <button
          className="btn btn-primary"
          onClick={fetchPrice}
          disabled={loading}
        >
          {loading ? <div className="spinner" /> : 'Fetch Price'}
        </button>
      </div>

      {error && !priceData && (
        <div className="error-message">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {priceData && (
        <div className="price-data">
          <div className="price-main">
            <div className="price-value">
              {priceData.currency} {formatNumber(priceData.price, 6)}
            </div>
            {priceData.change24h !== undefined && (
              <span className={`badge ${priceData.change24h >= 0 ? 'badge-success' : 'badge-danger'}`}>
                {priceData.change24h >= 0 ? '▲' : '▼'} {Math.abs(priceData.change24h).toFixed(2)}%
              </span>
            )}
          </div>

          <div className="price-details">
            <div className="detail-item">
              <span className="detail-label">Market Cap</span>
              <span className="detail-value">
                {priceData.currency} {formatNumber(priceData.marketCap, 0)}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">24h Volume</span>
              <span className="detail-value">
                {priceData.currency} {formatNumber(priceData.volume24h, 0)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PriceCard;
