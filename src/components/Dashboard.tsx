import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import './Dashboard.css';

interface UserStats {
  totalScore: number;
  gamesPlayed: number;
  achievements: any[];
  rank: number;
  recentScores: any[];
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      const response = await axios.get('/users/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch user stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loader"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.username}!</h1>
        <p>Ready to play and climb the leaderboard?</p>
      </div>

      <div className="dashboard-grid">
        {/* Quick Stats */}
        <div className="stats-overview">
          <h2>Your Stats</h2>
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-icon">🏆</div>
              <div className="stat-content">
                <h3>{stats?.totalScore || 0}</h3>
                <p>Total Score</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🎮</div>
              <div className="stat-content">
                <h3>{stats?.gamesPlayed || 0}</h3>
                <p>Games Played</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-content">
                <h3>#{stats?.rank || 'N/A'}</h3>
                <p>Global Rank</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🎖️</div>
              <div className="stat-content">
                <h3>{stats?.achievements?.length || 0}</h3>
                <p>Achievements</p>
              </div>
            </div>
          </div>
        </div>

        {/* Play Game Section */}
        <div className="play-section">
          <h2>Ready to Play?</h2>
          <div className="game-preview">
            <div className="game-thumbnail">
              <div className="game-icon">🐱</div>
              <h3>Blockchain Cat Adventure</h3>
              <p>Collect coins, avoid obstacles, and set new high scores!</p>
            </div>
            <button 
              className="play-button"
              onClick={() => navigate('/game')}
            >
              🎮 Play Now
            </button>
          </div>
        </div>

        {/* Recent Scores */}
        <div className="recent-scores">
          <h2>Recent Scores</h2>
          {stats?.recentScores && stats.recentScores.length > 0 ? (
            <div className="scores-list">
              {stats.recentScores.slice(0, 5).map((score, index) => (
                <div key={index} className="score-item">
                  <div className="score-value">{score.score}</div>
                  <div className="score-date">
                    {new Date(score.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-scores">
              <p>No scores yet. Play your first game!</p>
              <button 
                className="play-first-game"
                onClick={() => navigate('/game')}
              >
                Start Playing
              </button>
            </div>
          )}
        </div>

        {/* Achievements */}
        <div className="achievements">
          <h2>Achievements</h2>
          {stats?.achievements && stats.achievements.length > 0 ? (
            <div className="achievements-grid">
              {stats.achievements.map((achievement, index) => (
                <div key={index} className="achievement-item">
                  <div className="achievement-icon">🏅</div>
                  <div className="achievement-info">
                    <h4>{achievement.name}</h4>
                    <p>{achievement.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-achievements">
              <p>No achievements unlocked yet. Keep playing to earn them!</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <button 
              className="action-btn primary"
              onClick={() => navigate('/game')}
            >
              🎮 Play Game
            </button>
            <button 
              className="action-btn secondary"
              onClick={() => navigate('/leaderboard')}
            >
              🏆 View Leaderboard
            </button>
            <button 
              className="action-btn tertiary"
              onClick={fetchUserStats}
            >
              🔄 Refresh Stats
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
