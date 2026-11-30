const path = require('path');
const fs = require('fs');
const { query, queryOne, execute } = require('../database/db');

exports.getDocuments = (req, res) => {
  try {
    const { profile_id, category, search } = req.query;

    let sql = `
      SELECT d.*, p.name as profile_name 
      FROM documents d
      JOIN family_profiles p ON d.profile_id = p.id
      WHERE d.user_id = ?
    `;
    const params = [req.user.id];

    if (profile_id) {
      sql += ' AND d.profile_id = ?';
      params.push(profile_id);
    }

    if (category && category !== 'all') {
      sql += ' AND d.category = ?';
      params.push(category);
    }

    if (search && search.trim() !== '') {
      sql += ' AND (d.document_name LIKE ? OR d.description LIKE ?)';
      const s = `%${search.trim()}%`;
      params.push(s, s);
    }

    sql += ' ORDER BY d.upload_date DESC';

    const documents = query(sql, params);
    res.json({ documents });
  } catch (err) {
    console.error('[Documents] Get error:', err);
    res.status(500).json({ error: 'Failed to fetch documents.' });
  }
};

exports.uploadDocument = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const {
      profile_id,
      document_name,
      category = 'Prescription',
      description,
      associated_record_id
    } = req.body;

    if (!profile_id) {
      // Remove uploaded file if validation fails
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Profile ID is required.' });
    }

    const profile = queryOne('SELECT id FROM family_profiles WHERE id = ? AND user_id = ?', [profile_id, req.user.id]);
    if (!profile) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Invalid profile selected.' });
    }

    const docName = (document_name && document_name.trim() !== '') ? document_name.trim() : req.file.originalname;

    const result = execute(
      `INSERT INTO documents (
        user_id, profile_id, document_name, category,
        file_path, file_name, file_type, file_size, description, associated_record_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        profile_id,
        docName,
        category,
        req.file.path,
        req.file.filename,
        req.file.mimetype,
        req.file.size,
        description || null,
        associated_record_id || null
      ]
    );

    const newDoc = queryOne('SELECT * FROM documents WHERE id = ?', [Number(result.lastInsertRowid)]);

    res.status(201).json({
      message: 'Document uploaded successfully',
      document: newDoc
    });
  } catch (err) {
    console.error('[Documents] Upload error:', err);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Failed to upload document.' });
  }
};

exports.downloadDocument = (req, res) => {
  try {
    const docId = req.params.id;
    const document = queryOne('SELECT * FROM documents WHERE id = ? AND user_id = ?', [docId, req.user.id]);

    if (!document) {
      return res.status(404).json({ error: 'Document not found or access denied.' });
    }

    if (!fs.existsSync(document.file_path)) {
      return res.status(404).json({ error: 'File on disk no longer exists.' });
    }

    res.setHeader('Content-Type', document.file_type);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(document.document_name)}"`);
    res.sendFile(path.resolve(document.file_path));
  } catch (err) {
    console.error('[Documents] Download error:', err);
    res.status(500).json({ error: 'Failed to retrieve document file.' });
  }
};

exports.updateDocument = (req, res) => {
  try {
    const docId = req.params.id;
    const existing = queryOne('SELECT id FROM documents WHERE id = ? AND user_id = ?', [docId, req.user.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    const { document_name, category, description } = req.body;

    execute(
      `UPDATE documents 
       SET document_name = COALESCE(?, document_name),
           category = COALESCE(?, category),
           description = COALESCE(?, description)
       WHERE id = ? AND user_id = ?`,
      [document_name, category, description, docId, req.user.id]
    );

    const updated = queryOne('SELECT * FROM documents WHERE id = ?', [docId]);
    res.json({ message: 'Document updated', document: updated });
  } catch (err) {
    console.error('[Documents] Update error:', err);
    res.status(500).json({ error: 'Failed to update document.' });
  }
};

exports.deleteDocument = (req, res) => {
  try {
    const docId = req.params.id;
    const document = queryOne('SELECT * FROM documents WHERE id = ? AND user_id = ?', [docId, req.user.id]);
    if (!document) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    if (fs.existsSync(document.file_path)) {
      try {
        fs.unlinkSync(document.file_path);
      } catch (e) {
        console.warn('Failed to delete physical file:', e.message);
      }
    }

    execute('DELETE FROM documents WHERE id = ? AND user_id = ?', [docId, req.user.id]);
    res.json({ message: 'Document removed successfully.' });
  } catch (err) {
    console.error('[Documents] Delete error:', err);
    res.status(500).json({ error: 'Failed to delete document.' });
  }
};
