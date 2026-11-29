import express from 'express';
import cors from 'cors';
import db from './db.js';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// ===== API ROUTES FOR PETS =====

// GET /api/pets - List all pets (with optional search/filter)
app.get('/api/pets', async (req, res) => {
  try {
    const { q, species } = req.query;
    let sql = `
      SELECT p.*, o.full_name as owner_name 
      FROM pets p
      JOIN owners o ON p.owner_id = o.owner_id
    `;
    const params = [];
    let paramCount = 0;

    if (q) {
      sql += ` WHERE p.pet_name ILIKE $${++paramCount} OR p.breed ILIKE $${++paramCount} OR p.color_markings ILIKE $${++paramCount}`;
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    if (species) {
      sql += q ? ` AND p.species = $${++paramCount}` : ` WHERE p.species = $${++paramCount}`;
      params.push(species);
    }

    sql += ` ORDER BY p.registered_date DESC`;

    const { rows } = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not fetch pets' });
  }
});

// GET /api/pets/:id - Get one pet by ID
app.get('/api/pets/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid pet ID' });
    }

    const sql = `
      SELECT p.*, o.full_name as owner_name 
      FROM pets p
      JOIN owners o ON p.owner_id = o.owner_id
      WHERE p.pet_id = $1
    `;

    const { rows } = await db.query(sql, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Pet not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not fetch pet' });
  }
});

// POST /api/pets - Create a new pet
app.post('/api/pets', async (req, res) => {
  try {
    const { owner_id, pet_name, species, sex, breed, color_markings, age_years, description, photo, is_vaccinated, vaccine_name, last_vaccination_date } = req.body;

    // Validation
    const errors = [];
    if (!owner_id) errors.push('Owner is required');
    if (!pet_name || pet_name.trim() === '') errors.push('Pet name is required');
    if (!species || !['Dog', 'Cat'].includes(species)) errors.push('Species must be Dog or Cat');
    if (sex && !['Male', 'Female'].includes(sex)) errors.push('Sex must be Male or Female');
    if (age_years !== undefined && age_years < 0) errors.push('Age must be 0 or greater');
    if (is_vaccinated && (!vaccine_name || !last_vaccination_date)) {
      errors.push('Vaccine name and date are required when vaccinated');
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: 'Please fix the highlighted fields', errors });
    }

    const sql = `
      INSERT INTO pets (owner_id, pet_name, species, sex, breed, color_markings, age_years, description, photo, is_vaccinated, vaccine_name, last_vaccination_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

    const { rows } = await db.query(sql, [owner_id, pet_name, species, sex, breed, color_markings, age_years, description, photo, is_vaccinated, vaccine_name, last_vaccination_date]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not create pet' });
  }
});

// PUT /api/pets/:id - Update a pet
app.put('/api/pets/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid pet ID' });
    }

    const { owner_id, pet_name, species, sex, breed, color_markings, age_years, description, photo, is_vaccinated, vaccine_name, last_vaccination_date } = req.body;

    // Validation
    const errors = [];
    if (!owner_id) errors.push('Owner is required');
    if (!pet_name || pet_name.trim() === '') errors.push('Pet name is required');
    if (!species || !['Dog', 'Cat'].includes(species)) errors.push('Species must be Dog or Cat');
    if (sex && !['Male', 'Female'].includes(sex)) errors.push('Sex must be Male or Female');
    if (age_years !== undefined && age_years < 0) errors.push('Age must be 0 or greater');
    if (is_vaccinated && (!vaccine_name || !last_vaccination_date)) {
      errors.push('Vaccine name and date are required when vaccinated');
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: 'Please fix the highlighted fields', errors });
    }

    const sql = `
      UPDATE pets
      SET owner_id = $1, pet_name = $2, species = $3, sex = $4, breed = $5, color_markings = $6, age_years = $7, description = $8, photo = $9, is_vaccinated = $10, vaccine_name = $11, last_vaccination_date = $12
      WHERE pet_id = $13
      RETURNING *
    `;

    const { rows } = await db.query(sql, [owner_id, pet_name, species, sex, breed, color_markings, age_years, description, photo, is_vaccinated, vaccine_name, last_vaccination_date, id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Pet not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not update pet' });
  }
});

// DELETE /api/pets/:id - Delete a pet
app.delete('/api/pets/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid pet ID' });
    }

    const result = await db.query('DELETE FROM pets WHERE pet_id = $1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Pet not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not delete pet' });
  }
});

// ===== API ROUTE FOR OWNERS (dropdown) =====

// GET /api/owners - List all owners (for dropdown)
app.get('/api/owners', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT owner_id, full_name FROM owners ORDER BY full_name');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not fetch owners' });
  }
});

// Run a normal server on your laptop; on Vercel, export the app instead
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`API running at http://localhost:${PORT}`);
  });
}

export default app;