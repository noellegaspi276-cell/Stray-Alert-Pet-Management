import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api } from './api';

export default function PetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPet();
  }, [id]);

  const loadPet = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getPet(id);
      setPet(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading pet details...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!pet) return <div className="error">Pet not found</div>;

  return (
    <div className="pet-detail">
      <Link to="/" className="back-link">← Back to List</Link>
      
      <div className="detail-card">
        <div className="detail-header">
          <h1>{pet.pet_name}</h1>
          <span className={`badge ${pet.species.toLowerCase()}`}>{pet.species}</span>
        </div>

        <div className="detail-info">
          <div className="info-section">
            <h2>Basic Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Pet ID:</label>
                <span>{pet.pet_id}</span>
              </div>
              <div className="info-item">
                <label>Species:</label>
                <span>{pet.species}</span>
              </div>
              <div className="info-item">
                <label>Sex:</label>
                <span>{pet.sex || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Breed:</label>
                <span>{pet.breed || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Color/Markings:</label>
                <span>{pet.color_markings || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Age:</label>
                <span>{pet.age_years ? `${pet.age_years} years` : 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="info-section">
            <h2>Owner Information</h2>
            <div className="info-item">
              <label>Owner:</label>
              <span>{pet.owner_name}</span>
            </div>
          </div>

          <div className="info-section">
            <h2>Vaccination Status</h2>
            <div className="info-item">
              <label>Vaccinated:</label>
              <span className={pet.is_vaccinated ? 'status-yes' : 'status-no'}>
                {pet.is_vaccinated ? 'Yes' : 'No'}
              </span>
            </div>
            {pet.is_vaccinated && (
              <>
                <div className="info-item">
                  <label>Vaccine Name:</label>
                  <span>{pet.vaccine_name || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>Last Vaccination Date:</label>
                  <span>{pet.last_vaccination_date || 'N/A'}</span>
                </div>
              </>
            )}
          </div>

          {pet.description && (
            <div className="info-section">
              <h2>Description</h2>
              <p className="description">{pet.description}</p>
            </div>
          )}

          <div className="info-section">
            <h2>Registration</h2>
            <div className="info-item">
              <label>Registered Date:</label>
              <span>{pet.registered_date}</span>
            </div>
          </div>
        </div>

        <div className="detail-actions">
          <Link to={`/pets/${pet.pet_id}/edit`} className="btn btn-primary">
            Edit Pet
          </Link>
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this pet?')) {
                api.deletePet(pet.pet_id).then(() => navigate('/'));
              }
            }}
            className="btn btn-delete"
          >
            Delete Pet
          </button>
        </div>
      </div>
    </div>
  );
}