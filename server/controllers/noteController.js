import { Note } from '../models/Note.js';

export const getNotes = async (req, res, next) => {
  try {
    const { apartmentId } = req.query;
    if (!apartmentId) {
      return res.status(400).json({ success: false, message: 'apartmentId query parameter is required' });
    }

    const notes = await Note.find({ apartmentId }).sort({ isPinned: -1, createdAt: -1 });
    res.status(200).json({ success: true, data: notes });
  } catch (error) {
    next(error);
  }
};

// Create Note
export const createNote = async (req, res, next) => {
  try {
    const { apartmentId, content, author, color, isPinned } = req.body;

    if (!apartmentId || !content || !author) {
      return res.status(400).json({
        success: false,
        message: 'apartmentId, content, and author are required',
      });
    }

    const note = await Note.create({
      apartmentId,
      content,
      author,
      color: color || 'yellow',
      isPinned: Boolean(isPinned),
    });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// Update Note
export const updateNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await Note.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// Delete Note
export const deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Note.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    res.status(200).json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    next(error);
  }
};
