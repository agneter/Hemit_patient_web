import './App.scss'
import Header from './components/header/Header';
import PatientListPage from './pages/PatientListPage'

function App() {
  return (
    <>
      <Header />
      <main>
           <PatientListPage />
      </main>
    </>
  );
}

export default App
