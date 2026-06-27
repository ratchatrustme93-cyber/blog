const express = require('express');
const pool = require('../db/pool');
const auth = require('../middleware/auth');

const router = express.Router();

// Public: get comments for a post
router.get('/:postId', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM comments WHERE post_id = $1 ORDER BY created_at ASC',
      [req.params.postId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: add comment
router.post('/:postId', async (req, res) => {
  const { author_name, content } = req.body;
  if (!author_name || !content) return res.status(400).json({ error: 'Missing fields' });

  try {
    const { rows } = await pool.query(
      'INSERT INTO comments (post_id, author_name, content) VALUES ($1,$2,$3) RETURNING *',
      [req.params.postId, author_name.slice(0, 100), content.slice(0, 2000)]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: delete comment
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM comments WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
