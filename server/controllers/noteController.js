import { Note } from '../models/Note.js';

export const getNotes = async (req, res, next) => {
  try {
    const apartmentId = req.user.apartmentId;
    if (!apartmentId) {
      return res.status(400).json({ success: false, message: 'User does not belong to an apartment' });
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
    const apartmentId = req.user.apartmentId;
    const { content, color, isPinned } = req.body;
    const author = req.user.name || req.body.author;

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
    const { content, color, isPinned } = req.body;
    const updates = {};
    if (content !== undefined) updates.content = content;
    if (color !== undefined) updates.color = color;
    if (isPinned !== undefined) updates.isPinned = Boolean(isPinned);

    const updated = await Note.findOneAndUpdate(
      { _id: id, apartmentId: req.user.apartmentId },
      updates,
      { returnDocument: 'after', runValidators: true }
    );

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
    const deleted = await Note.findOneAndDelete({
      _id: id,
      apartmentId: req.user.apartmentId,
    });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    res.status(200).json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    next(error);
  }
};
