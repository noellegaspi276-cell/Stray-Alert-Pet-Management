import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api } from './api';

export default function PetForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    owner_id: '',
    pet_name: '',
    species: 'Dog',
    sex: '',
    breed: '',
    color_markings: '',
    age_years: '',
    description: '',
    photo: '',
    is_vaccinated: false,
    vaccine_name: '',
    last_vaccination_date: '',
  });

  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    loadOwners();
    if (isEdit) loadPet();
  }, [id]);

  const loadOwners = async () => {
    try {
      const data = await api.getOwners();
      setOwners(data);
    } catch (err) {
      setError('Could not load owners');
    }
  };

  const loadPet = async () => {
    try {
      setLoading(true);
      const data = await api.getPet(id);
      setFormData({
        owner_id: data.owner_id,
        pet_name: data.pet_name,
        species: data.species,
        sex: data.sex || '',
        breed: data.breed || '',
        color_markings: data.color_markings || '',
        age_years: data.age_years || '',
        description: data.description || '',
        photo: data.photo || '',
        is_vaccinated: Boolean(data.is_vaccinated),
        vaccine_name: data.vaccine_name || '',
        last_vaccination_date: data.last_vaccination_date || '',
      });
    } catch (err) {
      setError('Could not load pet');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setErrors([]);

    try {
      const payload = {
        ...formData,
        age_years: formData.age_years ? parseInt(formData.age_years) : null,
      };

      if (isEdit) {
        await api.updatePet(id, payload);
      } else {
        await api.createPet(payload);
      }
      navigate('/');
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
      } else {
        setError(err.message || 'Could not save pet');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="pet-form">
      <Link to="/" className="back-link">← Back to List</Link>
      
      <h1>{isEdit ? 'Edit Pet' : 'Add New Pet'}</h1>

      {error && <div className="error">{error}</div>}
      {errors.length > 0 && (
        <div className="error">
          <ul>
            {errors.map((err, i) => <li key={i}>{err}</li>)}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label htmlFor="owner_id">Owner *</label>
          <select
            id="owner_id"
            name="owner_id"
            value={formData.owner_id}
            onChange={handleChange}
            required
          >
            <option value="">Select an owner</option>
            {owners.map((owner) => (
              <option key={owner.owner_id} value={owner.owner_id}>
                {owner.full_name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="pet_name">Pet Name *</label>
          <input
            type="text"
            id="pet_name"
            name="pet_name"
            value={formData.pet_name}
            onChange={handleChange}
            required
            maxLength={10}
          />
        </div>

        <div className="form-group">
          <label htmlFor="species">Species *</label>
          <select
            id="species"
            name="species"
            value={formData.species}
            onChange={handleChange}
            required
          >
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="sex">Sex</label>
          <select
            id="sex"
            name="sex"
            value={formData.sex}
            onChange={handleChange}
          >
            <option value="">Select sex</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="breed">Breed</label>
          <input
            type="text"
            id="breed"
            name="breed"
            value={formData.breed}
            onChange={handleChange}
            maxLength={10}
          />
        </div>

        <div className="form-group">
          <label htmlFor="color_markings">Color/Markings</label>
          <input
            type="text"
            id="color_markings"
            name="color_markings"
            value={formData.color_markings}
            onChange={handleChange}
            maxLength={10}
          />
        </div>

        <div className="form-group">
          <label htmlFor="age_years">Age (years)</label>
          <input
            type="number"
            id="age_years"
            name="age_years"
            value={formData.age_years}
            onChange={handleChange}
            min="0"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
          />
        </div>

        <div className="form-group">
          <label htmlFor="photo">Photo URL</label>
          <input
            type="text"
            id="photo"
            name="photo"
            value={formData.photo}
            onChange={handleChange}
            placeholder="https://example.com/pet-photo.jpg"
          />
        </div>

        <div className="form-group checkbox-group">
          <input
            type="checkbox"
            id="is_vaccinated"
            name="is_vaccinated"
            checked={formData.is_vaccinated}
            onChange={handleChange}
          />
          <label htmlFor="is_vaccinated">Vaccinated</label>
        </div>

        {formData.is_vaccinated && (
          <>
            <div className="form-group">
              <label htmlFor="vaccine_name">Vaccine Name *</label>
              <input
                type="text"
                id="vaccine_name"
                name="vaccine_name"
                value={formData.vaccine_name}
                onChange={handleChange}
                required={formData.is_vaccinated}
                maxLength={20}
              />
            </div>

            <div className="form-group">
              <label htmlFor="last_vaccination_date">Last Vaccination Date *</label>
              <input
                type="date"
                id="last_vaccination_date"
                name="last_vaccination_date"
                value={formData.last_vaccination_date}
                onChange={handleChange}
                required={formData.is_vaccinated}
              />
            </div>
          </>
        )}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : isEdit ? 'Update Pet' : 'Add Pet'}
          </button>
          <Link to="/" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}