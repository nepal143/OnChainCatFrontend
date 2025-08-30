import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

const Login: React.FC = () => {
  const { login, register, connectWallet } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleWalletConnect = async () => {
    try {
      setError('');
      setLoading(true);
      const address = await connectWallet();
      setWalletAddress(address);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!walletAddress) {
      setError('Please connect your wallet first');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await login(walletAddress);
    } catch (error: any) {
      setError(error.message);
      // If user not found, switch to registration mode
      if (error.message.includes('User not found')) {
        setIsRegistering(true);
        setError('Account not found. Please register with a username.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!walletAddress) {
      setError('Please connect your wallet first');
      return;
    }

    if (!username || username.trim().length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await register(walletAddress, username.trim());
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Somania Game Platform</h1>
          <p>Connect your wallet to start playing</p>
        </div>

        <div className="login-content">
          {!walletAddress ? (
            <div className="wallet-section">
              <button 
                className="wallet-connect-btn"
                onClick={handleWalletConnect}
                disabled={loading}
              >
                {loading ? 'Connecting...' : 'Connect Wallet'}
              </button>
              <p className="wallet-info">
                We support MetaMask and other Web3 wallets
              </p>
            </div>
          ) : (
            <div className="auth-section">
              <div className="wallet-connected">
                <div className="wallet-icon">✅</div>
                <div className="wallet-details">
                  <p>Wallet Connected</p>
                  <code>{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</code>
                </div>
              </div>

              {isRegistering ? (
                <div className="register-form">
                  <h3>Create Your Account</h3>
                  <input
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    maxLength={20}
                    className="username-input"
                  />
                  <div className="auth-buttons">
                    <button 
                      className="register-btn"
                      onClick={handleRegister}
                      disabled={loading || !username}
                    >
                      {loading ? 'Creating Account...' : 'Register'}
                    </button>
                    <button 
                      className="back-btn"
                      onClick={() => setIsRegistering(false)}
                      disabled={loading}
                    >
                      Back to Login
                    </button>
                  </div>
                </div>
              ) : (
                <div className="login-form">
                  <button 
                    className="login-btn"
                    onClick={handleLogin}
                    disabled={loading}
                  >
                    {loading ? 'Logging in...' : 'Login'}
                  </button>
                  <button 
                    className="register-link"
                    onClick={() => setIsRegistering(true)}
                    disabled={loading}
                  >
                    New user? Register here
                  </button>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
        </div>

        <div className="login-footer">
          <p>Secure blockchain gaming powered by Web3</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
