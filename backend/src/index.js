const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Ensure database schema is up-to-date on startup
db.serialize(() => {
  db.run("PRAGMA foreign_keys = ON");
  db.run("ALTER TABLE portfolio_projects ADD COLUMN status TEXT DEFAULT 'Completed'", (err) => {
    // This will error if the column already exists, which is intended.
  });
});

// --- Labor Rates API ---
app.get('/api/labor-rates', (req, res) => {
  db.all("SELECT * FROM labor_rates", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/labor-rates', (req, res) => {
  const { name, unit, rate, category } = req.body;
  db.run("INSERT INTO labor_rates (name, unit, rate, category) VALUES (?, ?, ?, ?)",
    [name, unit, rate, category],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

app.put('/api/labor-rates/:id', (req, res) => {
  const { name, unit, rate, category } = req.body;
  db.run("UPDATE labor_rates SET name = ?, unit = ?, rate = ?, category = ? WHERE id = ?",
    [name, unit, rate, category, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// --- Quotations API ---
app.delete('/api/quotations/:id', (req, res) => {
  const quoteId = req.params.id;
  db.serialize(() => {
    // Delete items first due to foreign key constraints
    db.run("DELETE FROM quote_items WHERE quote_id = ?", [quoteId], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      
      db.run("DELETE FROM quotations WHERE id = ?", [quoteId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Quotation deleted successfully", deleted: this.changes });
      });
    });
  });
});

app.get('/api/quotations', (req, res) => {
  db.all("SELECT * FROM quotations ORDER BY created_at DESC", [], (err, rows) => {
    if (err) {
      console.error("GET /api/quotations error:", err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(rows || []);
  });
});

app.post('/api/quotations', (req, res) => {
  const { client_name, project_name, total_amount, items } = req.body;
  if (!client_name) return res.status(400).json({ error: "Client name is required" });

  db.serialize(() => {
    const stmt_quote = db.prepare("INSERT INTO quotations (client_name, project_name, total_amount, status) VALUES (?, ?, ?, 'draft')");
    stmt_quote.run([client_name, project_name, total_amount], function(err) {
      if (err) {
        console.error("POST /api/quotations error (quote):", err.message);
        return res.status(500).json({ error: err.message });
      }
      
      const quoteId = this.lastID;
      if (items && items.length > 0) {
        const stmt_items = db.prepare("INSERT INTO quote_items (quote_id, room_name, item_name, description, quantity, unit, rate, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        items.forEach(item => {
          stmt_items.run([
            quoteId, 
            item.room_name || '', 
            item.item_name || '', 
            item.description || '', 
            item.quantity || item.length * item.width || 0, 
            item.unit || 'sq.ft', 
            item.rate || 0, 
            item.amount || item.total || 0
          ]);
        });
        stmt_items.finalize();
      }
      res.json({ id: quoteId, message: "Quotation saved successfully" });
    });
    stmt_quote.finalize();
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Interior Design API is running' });
});

// --- Portfolio API ---
app.get('/api/portfolio', (req, res) => {
  db.all("SELECT * FROM portfolio_projects ORDER BY created_at DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/portfolio', (req, res) => {
  const { title, category, image_url, status } = req.body;
  if (!title || !category || !image_url) return res.status(400).json({ error: "All fields are required" });

  db.run("INSERT INTO portfolio_projects (title, category, image_url, status) VALUES (?, ?, ?, ?)",
    [title, category, image_url, status || 'Completed'],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, message: "Project added to showcase" });
    }
  );
});

app.delete('/api/portfolio/:id', (req, res) => {
  db.run("DELETE FROM portfolio_projects WHERE id = ?", [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Project removed", deleted: this.changes });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
