import { useIsAuthenticated, useMsal } from '@azure/msal-react'
import './App.scss'
import Header from './components/header/Header';
import PatientListPage from './pages/PatientListPage'
import { apiScope } from './auth/config'

function App() {
  const { instance } = useMsal()
  const isAuthenticated = useIsAuthenticated()

  return (
    <>
      <Header
        isAuthenticated={isAuthenticated}
        onLogin={() => instance.loginRedirect({ scopes: [apiScope] })}
        onLogout={() => instance.logoutRedirect()}
      />
      <main>
        {isAuthenticated ? (
          <PatientListPage />
        ) : (
          <section className="sign-in">
            <p>Logg inn for å åpne pasientweb.</p>
          </section>
        )}
      </main>
    </>
  );
}

export default App
