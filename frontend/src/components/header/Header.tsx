import { useMsal } from '@azure/msal-react'
import './Header.scss'

interface HeaderProps {
  isAuthenticated: boolean
  onLogin: () => void
  onLogout: () => void
}

function Header({ isAuthenticated, onLogin, onLogout }: HeaderProps) {
  const { instance } = useMsal()
  const account = instance.getActiveAccount() ?? instance.getAllAccounts()[0]
  const userName = account?.name || account?.username

  return (
    <header>
      <span className="app-title">Pasientweb</span>
      <div className="header-actions">
        {isAuthenticated ? (
          <>
            {userName && <span className="header-greeting">Hei, {userName}</span>}
            <button type="button" onClick={onLogout}>Logg ut</button>
          </>
        ) : (
          <button type="button" onClick={onLogin}>Logg inn</button>
        )}
      </div>
    </header>
  );
}

export default Header;