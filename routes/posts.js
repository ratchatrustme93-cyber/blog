const express = require('express');
const slugify = require('slugify');
const pool = require('../db/pool');
const auth = require('../middleware/auth');

const router = express.Router();

// Public: list published posts (with search & tag filter)
router.get('/', async (req, res) => {
  const { search, tag, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  const params = [];
  let where = 'WHERE published = true';

  if (search) {
    params.push(`%${search}%`);
    where += ` AND (title ILIKE $${params.length} OR content ILIKE $${params.length})`;
  }
  if (tag) {
    params.push(tag);
    where += ` AND $${params.length} = ANY(tags)`;
  }

  params.push(limit, offset);
  const q = `SELECT id, title, slug, excerpt, tags, created_at FROM posts ${where} ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;

  try {
    const { rows } = await pool.query(q, params);
    const countParams = params.slice(0, -2);
    const countQ = `SELECT COUNT(*) FROM posts ${where}`;
    const { rows: countRows } = await pool.query(countQ, countParams);
    res.json({ posts: rows, total: parseInt(countRows[0].count) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: get single post by slug
router.get('/:slug', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM posts WHERE slug = $1 AND published = true',
      [req.params.slug]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: list all posts (including drafts)
router.get('/admin/all', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, title, slug, tags, published, created_at FROM posts ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: create post
router.post('/', auth, async (req, res) => {
  const { title, content, tags = [], published = false, lat = null, lng = null, location_name = null } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Missing fields' });

  const slug = slugify(title, { lower: true, strict: true }) + '-' + Date.now();
  const excerpt = content.replace(/[#*`>\n]/g, ' ').slice(0, 200).trim();

  try {
    const { rows } = await pool.query(
      'INSERT INTO posts (title, slug, content, excerpt, tags, published, lat, lng, location_name) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',
      [title, slug, content, excerpt, tags, published, lat, lng, location_name]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: update post
router.put('/:id', auth, async (req, res) => {
  const { title, content, tags, published, lat, lng, location_name } = req.body;
  const excerpt = content?.replace(/[#*`>\n]/g, ' ').slice(0, 200).trim();

  try {
    const { rows } = await pool.query(
      `UPDATE posts SET
        title = COALESCE($1, title),
        content = COALESCE($2, content),
        excerpt = COALESCE($3, excerpt),
        tags = COALESCE($4, tags),
        published = COALESCE($5, published),
        lat = $6,
        lng = $7,
        location_name = $8,
        updated_at = NOW()
      WHERE id = $9 RETURNING *`,
      [title, content, excerpt, tags, published, lat ?? null, lng ?? null, location_name ?? null, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: delete post
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM posts WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
