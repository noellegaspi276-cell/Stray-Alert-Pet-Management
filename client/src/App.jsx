import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PetList from './PetList';
import PetDetail from './PetDetail';
import PetForm from './PetForm';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<PetList />} />
          <Route path="/pets/:id" element={<PetDetail />} />
          <Route path="/pets/new" element={<PetForm />} />
          <Route path="/pets/:id/edit" element={<PetForm />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;