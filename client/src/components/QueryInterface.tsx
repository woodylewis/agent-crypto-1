import React, { useState } from 'react';
import '../styles/QueryInterface.css';

interface QueryInterfaceProps {
  selectedCrypto: 'LINEA' | 'DEEP' | 'SUI';
  onQueryResult?: (result: any) => void;
}

const QueryInterface: React.FC<QueryInterfaceProps> = ({ selectedCrypto, onQueryResult }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const exampleQueries = [
    `What is the current price of ${selectedCrypto}?`,
    `Show me detailed information about ${selectedCrypto}`,
    `Compare ${selectedCrypto} with Bitcoin`,
    `What's the market cap of ${selectedCrypto}?`,
    `How has ${selectedCrypto} performed in the last 24 hours?`
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
        if (onQueryResult) onQueryResult(data);
      } else {
        setError(data.error || 'Query failed');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (exampleQuery: string) => {
    setQuery(exampleQuery);
  };

  return (
    <div className="query-interface card fade-in">
      <h2 className="card-title">🤖 Ask the Agent</h2>
      <p className="subtitle">Ask any question about {selectedCrypto} cryptocurrency in natural language</p>

      <form onSubmit={handleSubmit} className="query-form">
        <div className="input-group">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`e.g., What is the current price of ${selectedCrypto} in EUR?`}
            className="query-input"
            disabled={loading}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !query.trim()}
          >
            {loading ? <div className="spinner" /> : 'Ask'}
          </button>
        </div>
      </form>

      <div className="example-queries">
        <p className="example-label">Example queries:</p>
        <div className="example-buttons">
          {exampleQueries.map((exampleQuery, index) => (
            <button
              key={index}
              className="btn btn-secondary example-btn"
              onClick={() => handleExampleClick(exampleQuery)}
              disabled={loading}
            >
              {exampleQuery}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="query-result">
          <div className="result-header">
            <h3>Response</h3>
            <div className="result-meta">
              <span className="meta-item">
                💰 Cost: ${result.cost?.toFixed(4)}
              </span>
              <span className="meta-item">
                ⏱️ {result.duration}ms
              </span>
              <span className="meta-item">
                🔄 {result.turns} turns
              </span>
            </div>
          </div>
          <div className="result-content">
            <p>{result.response}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default QueryInterface;
