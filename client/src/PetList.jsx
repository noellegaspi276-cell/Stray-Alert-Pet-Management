import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api';

export default function PetList() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('');

  useEffect(() => {
    loadPets();
  }, [search, speciesFilter]);

  const loadPets = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (search) params.q = search;
      if (speciesFilter) params.species = speciesFilter;
      const data = await api.getPets(params);
      setPets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this pet?')) return;
    try {
      await api.deletePet(id);
      loadPets();
    } catch (err) {
      alert('Could not delete pet');
    }
  };

  if (loading) return <div className="loading">Loading pets...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="pet-list">
      <h1>Pet Management</h1>
      
      <div className="filters">
        <input
          type="text"
          placeholder="Search by name, breed, or color..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        
        <select
          value={speciesFilter}
          onChange={(e) => setSpeciesFilter(e.target.value)}
          className="filter-select"
        >
          <option value="">All Species</option>
          <option value="Dog">Dogs</option>
          <option value="Cat">Cats</option>
        </select>

        <Link to="/pets/new" className="btn btn-primary">
          Add New Pet
        </Link>
      </div>

      {pets.length === 0 ? (
        <div className="empty">No pets found. Try adjusting your search or add a new pet.</div>
      ) : (
        <div className="pet-grid">
          {pets.map((pet) => (
            <div key={pet.pet_id} className="pet-card">
              <div className="pet-header">
                <h3>{pet.pet_name}</h3>
                <span className={`badge ${pet.species.toLowerCase()}`}>{pet.species}</span>
              </div>
              <div className="pet-info">
                <p><strong>Breed:</strong> {pet.breed || 'N/A'}</p>
                <p><strong>Color:</strong> {pet.color_markings || 'N/A'}</p>
                <p><strong>Age:</strong> {pet.age_years || 'N/A'} years</p>
                <p><strong>Owner:</strong> {pet.owner_name}</p>
                <p><strong>Vaccinated:</strong> {pet.is_vaccinated ? 'Yes' : 'No'}</p>
              </div>
              <div className="pet-actions">
                <Link to={`/pets/${pet.pet_id}`} className="btn btn-view">
                  View
                </Link>
                <Link to={`/pets/${pet.pet_id}/edit`} className="btn btn-edit">
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(pet.pet_id)}
                  className="btn btn-delete"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}