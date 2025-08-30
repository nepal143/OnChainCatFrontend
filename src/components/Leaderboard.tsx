import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Leaderboard.css';

interface LeaderboardEntry {
  rank: number;
  username: string;
  walletAddress: string;
  score: number;
  createdAt: string;
}

const Leaderboard: React.FC = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLeaderboard();
  }, [currentPage]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/highscores/leaderboard?page=${currentPage}&limit=20`);
      setLeaderboard(response.data.leaderboard);
      setError('');
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
      setError('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getRankEmoji = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '🏅';
    }
  };

  const formatWalletAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading && leaderboard.length === 0) {
    return (
      <div className="leaderboard-loading">
        <div className="loader"></div>
        <p>Loading leaderboard...</p>
      </div>
    );
  }

  return (
    <div className="leaderboard">
      <div className="leaderboard-header">
        <h1>🏆 Global Leaderboard</h1>
        <p>Top players competing for blockchain rewards</p>
        <button 
          className="refresh-btn"
          onClick={fetchLeaderboard}
          disabled={loading}
        >
          {loading ? '🔄 Refreshing...' : '🔄 Refresh'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      <div className="leaderboard-content">
        {leaderboard.length === 0 ? (
          <div className="no-scores">
            <h3>🎮 No scores yet!</h3>
            <p>Be the first to play and claim the top spot!</p>
          </div>
        ) : (
          <>
            {/* Top 3 Podium */}
            <div className="podium">
              {leaderboard.slice(0, 3).map((entry) => (
                <div 
                  key={entry.rank} 
                  className={`podium-place place-${entry.rank}`}
                >
                  <div className="podium-rank">
                    <span className="rank-emoji">{getRankEmoji(entry.rank)}</span>
                    <span className="rank-number">#{entry.rank}</span>
                  </div>
                  <div className="podium-player">
                    <div className="player-avatar">
                      {entry.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="player-name">{entry.username}</div>
                    <div className="player-wallet">
                      {formatWalletAddress(entry.walletAddress)}
                    </div>
                  </div>
                  <div className="podium-score">{entry.score.toLocaleString()}</div>
                </div>
              ))}
            </div>

            {/* Full Leaderboard Table */}
            <div className="leaderboard-table">
              <div className="table-header">
                <div className="header-rank">Rank</div>
                <div className="header-player">Player</div>
                <div className="header-score">Score</div>
                <div className="header-date">Date</div>
              </div>

              <div className="table-body">
                {leaderboard.map((entry) => (
                  <div 
                    key={`${entry.rank}-${entry.walletAddress}`} 
                    className={`table-row ${entry.rank <= 3 ? 'top-three' : ''}`}
                  >
                    <div className="row-rank">
                      <span className="rank-emoji">{getRankEmoji(entry.rank)}</span>
                      <span className="rank-number">#{entry.rank}</span>
                    </div>
                    <div className="row-player">
                      <div className="player-avatar-small">
                        {entry.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="player-info">
                        <div className="player-name">{entry.username}</div>
                        <div className="player-wallet">
                          {formatWalletAddress(entry.walletAddress)}
                        </div>
                      </div>
                    </div>
                    <div className="row-score">
                      {entry.score.toLocaleString()}
                    </div>
                    <div className="row-date">
                      {formatDate(entry.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination */}
            <div className="leaderboard-pagination">
              <button 
                className="page-btn"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1 || loading}
              >
                ← Previous
              </button>
              <span className="page-info">Page {currentPage}</span>
              <button 
                className="page-btn"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={leaderboard.length < 20 || loading}
              >
                Next →
              </button>
            </div>
          </>
        )}
      </div>

      <div className="leaderboard-footer">
        <div className="stats-info">
          <div className="stat">
            <span className="stat-label">Total Players:</span>
            <span className="stat-value">{leaderboard.length > 0 ? '🎮' : '0'}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Highest Score:</span>
            <span className="stat-value">
              {leaderboard.length > 0 ? leaderboard[0].score.toLocaleString() : '0'}
            </span>
          </div>
        </div>
        <p className="footer-note">
          Rankings update in real-time. Play now to climb the leaderboard! 🚀
        </p>
      </div>
    </div>
  );
};

export default Leaderboard;
