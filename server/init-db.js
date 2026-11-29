const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'stray-alert.db');
const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');

// Delete existing database if it exists
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log('Deleted existing database');
}

// Read schema
const schema = fs.readFileSync(schemaPath, 'utf8');

// Create new database and run schema
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error creating database:', err.message);
    process.exit(1);
  }
  console.log('Created new database');

  // Run schema (split by semicolon and execute each statement)
  const statements = schema.split(';').filter(s => s.trim());
  
  db.serialize(() => {
    statements.forEach((statement, index) => {
      if (statement.trim()) {
        db.run(statement, (err) => {
          if (err) {
            console.error(`Error in statement ${index + 1}:`, err.message);
          }
        });
      }
    });

    // Insert sample data
    db.run(`
      INSERT INTO owners (full_name, email, contact_number, address, password_hash, is_admin, registered_date)
      VALUES 
        ('Maria Santos', 'maria@example.com', '0917 123 4567', '123 Main St, City', 'hashed123', 0, '2024-01-15'),
        ('Juan dela Cruz', 'juan@example.com', '0918 765 4321', '456 Oak Ave, City', 'hashed456', 0, '2024-02-20'),
        ('Dr. Cruz', 'admin@vetclinic.com', '0917 999 8888', 'Main Street Veterinary Clinic', 'adminhash', 1, '2024-01-01')
    `, (err) => {
      if (err) console.error('Error inserting owners:', err.message);
      else console.log('Inserted sample owners');
    });

    db.run(`
      INSERT INTO pets (owner_id, pet_name, species, sex, breed, color_markings, age_years, description, photo, is_vaccinated, vaccine_name, last_vaccination_date, registered_date)
      VALUES 
        (1, 'Bantay', 'Dog', 'Male', 'Aspin', 'Brown with white chest', 3, 'Friendly, answers to his name. Red collar.', NULL, 1, 'Anti-rabies', '2024-08-30', '2024-01-15'),
        (1, 'Mingming', 'Cat', 'Female', 'Puspin', 'Orange tabby', 2, 'Shy around strangers.', NULL, 0, NULL, NULL, '2024-02-10'),
        (2, 'Choco', 'Dog', 'Male', 'Shih Tzu', 'Brown and white', 5, 'Small, long hair. Likes treats.', NULL, 1, 'Anti-rabies + 5-in-1', '2024-05-15', '2024-03-01'),
        (3, 'Lucky', 'Dog', 'Male', 'Labrador', 'Golden', 4, 'Very energetic and playful.', NULL, 1, '5-in-1', '2024-09-01', '2024-06-15'),
        (2, 'Whiskers', 'Cat', 'Male', 'Siamese', 'Cream with brown points', 1, 'Very vocal and affectionate.', NULL, 0, NULL, NULL, '2024-10-01')
    `, (err) => {
      if (err) console.error('Error inserting pets:', err.message);
      else console.log('Inserted sample pets');
    });

    setTimeout(() => {
      db.close();
      console.log('Database initialization complete');
      process.exit(0);
    }, 1000);
  });
});