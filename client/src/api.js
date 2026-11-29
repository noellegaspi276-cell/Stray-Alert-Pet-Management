const API_BASE = 'http://localhost:3000/api';

export const api = {
  // Pets
  getPets: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/pets${query ? `?${query}` : ''}`);
    if (!res.ok) throw new Error('Could not fetch pets');
    return res.json();
  },

  getPet: async (id) => {
    const res = await fetch(`${API_BASE}/pets/${id}`);
    if (!res.ok) throw new Error('Could not fetch pet');
    return res.json();
  },

  createPet: async (pet) => {
    const res = await fetch(`${API_BASE}/pets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pet),
    });
    if (!res.ok) {
      const error = await res.json();
      throw error;
    }
    return res.json();
  },

  updatePet: async (id, pet) => {
    const res = await fetch(`${API_BASE}/pets/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pet),
    });
    if (!res.ok) {
      const error = await res.json();
      throw error;
    }
    return res.json();
  },

  deletePet: async (id) => {
    const res = await fetch(`${API_BASE}/pets/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Could not delete pet');
  },

  // Owners
  getOwners: async () => {
    const res = await fetch(`${API_BASE}/owners`);
    if (!res.ok) throw new Error('Could not fetch owners');
    return res.json();
  },
};
