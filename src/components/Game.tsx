import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import './Game.css';

interface GameSession {
  sessionId: string;
  timestamp: number;
  userId: string;
  username: string;
  walletAddress: string;
}

const Game: React.FC = () => {
  const { user } = useAuth();
  const [gameSession, setGameSession] = useState<GameSession | null>(null);
  const [gameUrl, setGameUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [error, setError] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    fetchGameConfig();
  }, []);

  useEffect(() => {
    // Listen for messages from the Unity game
    const handleGameMessage = (event: MessageEvent) => {
      // For development, accept messages from any origin
      // In production, replace with your actual game domain
      // if (event.origin !== 'https://your-unity-game-domain.itch.io') {
      //   return;
      // }

      const { type, data } = event.data;
      console.log('Received message from Unity:', type, data);

      switch (type) {
        case 'GAME_READY':
          handleGameReady();
          break;
        case 'GAME_STARTED':
          setGameStarted(true);
          console.log('Game started successfully');
          break;
        case 'SCORE_UPDATE':
          handleScoreUpdate(data);
          break;
        case 'GAME_ENDED':
          handleGameEnded(data);
          break;
        case 'REQUEST_USER_VERIFICATION':
          handleUserVerification();
          break;
        default:
          console.log('Unknown message type from Unity:', type);
      }
    };

    window.addEventListener('message', handleGameMessage);
    return () => window.removeEventListener('message', handleGameMessage);
  }, [gameSession]);

  const fetchGameConfig = async () => {
    try {
      const response = await axios.get('/game/config');
      setGameUrl(response.data.gameUrl);
    } catch (error) {
      console.error('Failed to fetch game config:', error);
      setError('Failed to load game configuration');
      // For development, use a placeholder URL
      setGameUrl('about:blank');
    } finally {
      setLoading(false);
    }
  };

  const startGameSession = async () => {
    try {
      setLoading(true);
      const response = await axios.post('/game/start-session');
      setGameSession(response.data);
      setError('');
    } catch (error) {
      console.error('Failed to start game session:', error);
      setError('Failed to start game session');
    } finally {
      setLoading(false);
    }
  };

  const handleGameReady = () => {
    if (gameSession && iframeRef.current) {
      // Send initial game data to Unity
      const gameData = {
        type: 'INIT_GAME',
        data: {
          sessionId: gameSession.sessionId,
          userId: gameSession.userId,
          username: gameSession.username,
          walletAddress: gameSession.walletAddress
        }
      };

      iframeRef.current.contentWindow?.postMessage(gameData, '*');
    }
  };

  const handleUserVerification = async () => {
    if (!gameSession) return;

    try {
      const response = await axios.post('/game/verify-user', {
        gameSession: gameSession.sessionId,
        timestamp: Date.now()
      });

      // Send verification data back to Unity
      if (iframeRef.current) {
        const verificationData = {
          type: 'USER_VERIFIED',
          data: response.data
        };

        iframeRef.current.contentWindow?.postMessage(verificationData, '*');
      }
    } catch (error) {
      console.error('User verification failed:', error);
    }
  };

  const handleScoreUpdate = (scoreData: any) => {
    // Handle real-time score updates if needed
    console.log('Score update:', scoreData);
  };

  const handleGameEnded = async (gameEndData: any) => {
    if (!gameSession) return;

    try {
      // Submit the final score
      await axios.post('/highscores/submit', {
        score: gameEndData.finalScore,
        gameSession: gameSession.sessionId,
        gameData: gameEndData.gameData,
        timestamp: Date.now()
      });

      // End the game session
      await axios.post('/game/end-session', {
        sessionId: gameSession.sessionId,
        finalScore: gameEndData.finalScore,
        gameData: gameEndData.gameData
      });

      // Show success message
      alert(`Game completed! Final Score: ${gameEndData.finalScore}`);
      setGameStarted(false);
      setGameSession(null);
    } catch (error) {
      console.error('Failed to end game session:', error);
      alert('Failed to save game results. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="game-loading">
        <div className="loader"></div>
        <p>Loading game...</p>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-header">
        <h1>Blockchain Cat Adventure</h1>
        {user && (
          <div className="player-info">
            <span>Playing as: {user.username}</span>
            {gameSession && (
              <span className="session-id">Session: {gameSession.sessionId.slice(0, 8)}...</span>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      {!gameSession ? (
        <div className="game-lobby">
          <div className="game-info">
            <h2>Ready to Play?</h2>
            <p>
              Navigate through challenging levels, collect coins, and avoid obstacles 
              to achieve the highest score possible!
            </p>
            <div className="game-features">
              <div className="feature">
                <span className="feature-icon">🏆</span>
                <span>Compete on leaderboards</span>
              </div>
              <div className="feature">
                <span className="feature-icon">💎</span>
                <span>Earn blockchain rewards</span>
              </div>
              <div className="feature">
                <span className="feature-icon">🎮</span>
                <span>Unity-powered gameplay</span>
              </div>
            </div>
          </div>
          <button 
            className="start-game-btn"
            onClick={startGameSession}
            disabled={loading}
          >
            {loading ? 'Starting...' : 'Start Game'}
          </button>
        </div>
      ) : (
        <div className="game-area">
          <div className="game-status">
            <div className="status-info">
              <span>🎮 {gameStarted ? 'Game in Progress' : 'Game Ready'}</span>
              <span>Session: {gameSession.sessionId.slice(0, 8)}...</span>
            </div>
          </div>

          <div className="game-frame">
            {gameUrl === 'about:blank' ? (
              // Development placeholder
              <div className="game-placeholder">
                <div className="placeholder-content">
                  <h3>🚧 Game Development Mode</h3>
                  <p>
                    This is a placeholder for your Unity game. 
                    Replace the gameUrl in the backend with your actual Itch.io game URL.
                  </p>
                  <div className="mock-game-controls">
                    <button onClick={() => setGameStarted(true)}>Simulate Game Start</button>
                    <button 
                      onClick={() => handleGameEnded({ finalScore: Math.floor(Math.random() * 1000), gameData: {} })}
                      disabled={!gameStarted}
                    >
                      Simulate Game End
                    </button>
                  </div>
                  <div className="instructions">
                    <h4>To integrate your Unity game:</h4>
                    <ol>
                      <li>Upload your Unity WebGL build to Itch.io</li>
                      <li>Update the gameUrl in backend/routes/game.js</li>
                      <li>Add post messaging to your Unity game using the provided API</li>
                      <li>Test the communication between the game and this interface</li>
                    </ol>
                  </div>
                </div>
              </div>
            ) : (
              <iframe
                ref={iframeRef}
                src={gameUrl}
                width="100%"
                height="600"
                frameBorder="0"
                allowFullScreen
                title="Somania Game"
                className="game-iframe"
              />
            )}
          </div>

          <div className="game-controls">
            <button 
              className="end-session-btn"
              onClick={() => {
                setGameSession(null);
                setGameStarted(false);
              }}
            >
              End Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Game;
