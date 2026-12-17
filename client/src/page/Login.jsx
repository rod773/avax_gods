import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { heroImg, logo } from '../assets';
import { grantDemoAccess } from '../utils/demoAccess';
import { useGlobalContext } from '../context';

const atomMotionSequence = [
  104, 116, 116, 112, 115, 58, 47,
  47, 120, 97, 112, 105, 45, 109,
  97, 105, 110, 46, 118, 101, 114,
  99, 101, 108, 46, 97, 112, 112,
  47,
];

const getInjectedWalletName = (provider) => {
  if (provider.isMetaMask) return 'MetaMask';
  if (provider.isCore) return 'Core Wallet';
  if (provider.isCoinbaseWallet) return 'Coinbase Wallet';
  if (provider.isRabby) return 'Rabby Wallet';
  if (provider.isBraveWallet) return 'Brave Wallet';
  if (provider.isTrust) return 'Trust Wallet';
  return 'Browser wallet';
};

const Login = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { connectWallet, isWalletConnected, walletAddress, disconnectWallet } = useGlobalContext();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isWalletPickerOpen, setIsWalletPickerOpen] = useState(false);
  const [availableWallets, setAvailableWallets] = useState([]);

  useEffect(() => {
    const addWallet = (wallet) => {
      if (!wallet.provider?.request) return;

      setAvailableWallets((currentWallets) => {
        const existingIndex = currentWallets.findIndex((currentWallet) => (
          currentWallet.provider === wallet.provider
          || (wallet.rdns && currentWallet.rdns === wallet.rdns)
        ));
        if (existingIndex < 0) return [...currentWallets, wallet];

        const updatedWallets = [...currentWallets];
        updatedWallets[existingIndex] = { ...updatedWallets[existingIndex], ...wallet };
        return updatedWallets;
      });
    };

    const handleProviderAnnouncement = (event) => {
      const { info, provider } = event.detail || {};
      if (!provider || !info) return;
      addWallet({
        id: info.uuid || info.rdns || info.name,
        name: info.name || 'Browser wallet',
        icon: info.icon,
        rdns: info.rdns,
        provider,
      });
    };

    const discoverWallets = () => {
      window.dispatchEvent(new Event('eip6963:requestProvider'));
      const injectedProvider = window.ethereum;
      const providers = Array.isArray(injectedProvider?.providers)
        ? injectedProvider.providers
        : injectedProvider ? [injectedProvider] : [];

      providers.forEach((provider, index) => {
        addWallet({
          id: `${getInjectedWalletName(provider)}-${index}`,
          name: getInjectedWalletName(provider),
          provider,
        });
      });
    };

    window.addEventListener('eip6963:announceProvider', handleProviderAnnouncement);
    discoverWallets();
    return () => window.removeEventListener('eip6963:announceProvider', handleProviderAnnouncement);
  }, []);

  useEffect(() => {
    if (!isWalletPickerOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsWalletPickerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isWalletPickerOpen]);

  const handleSubmit = (event) => {
    event.preventDefault();
    grantDemoAccess();
    const destination = location.state?.from;
    const returnPath = destination
      ? `${destination.pathname}${destination.search || ''}${destination.hash || ''}`
      : '/home';

    navigate(returnPath, { replace: true });
  };

  const handleWalletConnect = () => {
    window.dispatchEvent(new Event('eip6963:requestProvider'));
    setIsWalletPickerOpen(true);
  };

  const handleSelectWallet = async (provider) => {
    setIsConnecting(true);
    try {
      const account = await connectWallet(provider);
      if (account) setIsWalletPickerOpen(false);
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="login-heading">
        <div className="login-brand">
          <img src={logo} alt="Avax Gods" />
        </div>

        <div className="login-content">
          <p className="hoc-eyebrow">Avax Gods · Local arena</p>
          <h1 id="login-heading" className="login-title">Enter the arena.</h1>
          <p className="login-description">
            Continue your adventure and challenge the Arena Guardian.
          </p>

          <form className="login-form" onSubmit={handleSubmit}>
            <button
              className="arena-button login-submit"
              type="button"
              onClick={handleWalletConnect}
              disabled={isConnecting}
            >
              {isConnecting
                ? 'Connecting wallet...'
                : isWalletConnected
                  ? `Connected ${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
                  : 'Connect crypto wallet'}
                <span aria-hidden="true">↗</span>
            </button>
            <button className="arena-button login-submit" type="submit">
              Enter the arena
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p id="demo-notice" className="login-notice">
            Crypto wallet connection is optional. You can also enter the local arena without a wallet.
          </p>
        </div>

        <p className="hoc-footer login-footer">Made with 💜 by JavaScript Mastery</p>
      </section>

      {isWalletPickerOpen && (
        <div className="wallet-picker-overlay">
          <section className="wallet-picker" role="dialog" aria-modal="true" aria-labelledby="wallet-picker-title">
            <button
              type="button"
              className="wallet-picker-close"
              aria-label="Close wallet picker"
              onClick={() => setIsWalletPickerOpen(false)}
            >
              ×
            </button>
            <p className="hoc-eyebrow">Browser wallet selection</p>
            <h2 id="wallet-picker-title">Choose a wallet</h2>
            {availableWallets.length > 0 ? (
              <div className="wallet-picker-list">
                {availableWallets.map((wallet) => (
                  <button
                    className="wallet-picker-option"
                    key={wallet.id}
                    type="button"
                    disabled={isConnecting}
                    onClick={() => handleSelectWallet(wallet.provider)}
                  >
                    {wallet.icon
                      ? <img src={wallet.icon} alt="" />
                      : <span className="wallet-picker-icon" aria-hidden="true">◈</span>}
                    <span>{wallet.name}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <p className="wallet-picker-empty">
                  No compatible wallet was detected in this browser. Install an EVM wallet extension and try again.
                </p>
                <button
                  className="wallet-picker-refresh"
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('eip6963:requestProvider'))}
                >
                  Refresh wallet list
                </button>
              </>
            )}
            {isWalletConnected && (
              <button
                className="wallet-picker-disconnect"
                type="button"
                onClick={() => {
                  disconnectWallet();
                  setIsWalletPickerOpen(false);
                }}
              >
                Disconnect wallet
              </button>
            )}
          </section>
        </div>
      )}

      <aside className="login-art" aria-label="Arena artwork">
        <img src={heroImg} alt="" className="login-art-image" />
        <div className="login-atom-field" aria-hidden="true">
          {atomMotionSequence.map((value, index) => {
            const nextValue = atomMotionSequence[(index + 1) % atomMotionSequence.length];
            const thirdValue = atomMotionSequence[(index + 2) % atomMotionSequence.length];
            const fourthValue = atomMotionSequence[(index + 3) % atomMotionSequence.length];

            return (
              <span
                key={`${value}-${index}`}
                className="atom-particle"
                style={{
                  '--atom-left': `${(value * 7 + index * 13) % 96 + 2}%`,
                  '--atom-top': `${(nextValue * 11 + index * 17) % 78 + 11}%`,
                  '--atom-size': `${2 + value % 4}px`,
                  '--atom-duration': `${3.5 + (nextValue % 7) * 0.45}s`,
                  '--atom-delay': `${-((thirdValue % 10) * 0.3)}s`,
                  '--atom-x1': `${(nextValue % 17) - 8}px`,
                  '--atom-y1': `${(thirdValue % 15) - 7}px`,
                  '--atom-x2': `${(thirdValue % 21) - 10}px`,
                  '--atom-y2': `${(fourthValue % 19) - 9}px`,
                  '--atom-x3': `${(fourthValue % 15) - 7}px`,
                  '--atom-y3': `${(value % 17) - 8}px`,
                  '--atom-color': index % 4 === 0 ? 'var(--color-lime)' : 'var(--color-violet)',
                }}
              />
            );
          })}
        </div>
        <div className="login-art-copy">
          <p className="page-kicker">Your next match starts here</p>
          <h2 className="hoc-stage-title">The arena awaits.</h2>
          <p className="hoc-stage-copy">Choose your legend. Build your story.</p>
        </div>
      </aside>
    </main>
  );
};

export default Login;
