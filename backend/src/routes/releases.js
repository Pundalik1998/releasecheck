const express = require('express');
const { pool } = require('../db');
const {
  RELEASE_STEPS,
  formatRelease,
  normalizeCompletedSteps,
} = require('../constants');

const router = express.Router();

router.get('/steps', (_req, res) => {
  res.json({ steps: RELEASE_STEPS });
});

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT * FROM releases ORDER BY date DESC, id DESC'
    );
    res.json(result.rows.map(formatRelease));
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM releases WHERE id = $1', [
      req.params.id,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Release not found' });
    }
    res.json(formatRelease(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, date, additionalInfo = '', completedSteps = [] } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Release name is required' });
    }
    if (!date) {
      return res.status(400).json({ error: 'Release date is required' });
    }

    const normalizedSteps = normalizeCompletedSteps(completedSteps);
    const result = await pool.query(
      `INSERT INTO releases (name, date, additional_info, completed_steps)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name.trim(), date, additionalInfo, JSON.stringify(normalizedSteps)]
    );

    res.status(201).json(formatRelease(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { name, date, additionalInfo, completedSteps } = req.body;
    const existing = await pool.query('SELECT * FROM releases WHERE id = $1', [
      req.params.id,
    ]);

    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Release not found' });
    }

    const current = existing.rows[0];
    const updatedName = name !== undefined ? name.trim() : current.name;
    const updatedDate = date !== undefined ? date : current.date;
    const updatedInfo =
      additionalInfo !== undefined ? additionalInfo : current.additional_info;
    const updatedSteps =
      completedSteps !== undefined
        ? normalizeCompletedSteps(completedSteps)
        : normalizeCompletedSteps(current.completed_steps);

    if (!updatedName) {
      return res.status(400).json({ error: 'Release name is required' });
    }
    if (!updatedDate) {
      return res.status(400).json({ error: 'Release date is required' });
    }

    const result = await pool.query(
      `UPDATE releases
       SET name = $1, date = $2, additional_info = $3, completed_steps = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [
        updatedName,
        updatedDate,
        updatedInfo,
        JSON.stringify(updatedSteps),
        req.params.id,
      ]
    );

    res.json(formatRelease(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const result = await pool.query(
      'DELETE FROM releases WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Release not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
