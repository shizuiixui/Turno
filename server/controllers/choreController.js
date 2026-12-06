import { Chore } from '../models/Chore.js';

// Due Date
const getNextDueDate = (currentDate, frequency) => {
  const base = currentDate ? new Date(currentDate) : new Date();
  const next = new Date(base);

  switch (frequency) {
    case 'daily':
      next.setDate(next.getDate() + 1);
      break;
    case 'every_3_days':
      next.setDate(next.getDate() + 3);
      break;
    case 'biweekly':
      next.setDate(next.getDate() + 14);
      break;
    case 'weekly':
    default:
      next.setDate(next.getDate() + 7);
      break;
  }
  return next;
};

export const getChores = async (req, res, next) => {
  try {
    const apartmentId = req.user.apartmentId;
    if (!apartmentId) {
      return res.status(400).json({ success: false, message: 'User does not belong to an apartment' });
    }

    const chores = await Chore.find({ apartmentId }).sort({ dueDate: 1 });
    res.status(200).json({ success: true, data: chores });
  } catch (error) {
    next(error);
  }
};

export const createChore = async (req, res, next) => {
  try {
    const apartmentId = req.user.apartmentId;
    const { title, icon, frequency, rotationOrder, currentAssignee, dueDate } = req.body;

    if (!apartmentId || !title) {
      return res.status(400).json({
        success: false,
        message: 'apartmentId and title are required',
      });
    }

    const order = Array.isArray(rotationOrder) ? rotationOrder : [];
    const assignee = currentAssignee || order[0] || 'Unassigned';

    const chore = await Chore.create({
      apartmentId,
      title,
      icon: icon || 'trash',
      frequency: frequency || 'weekly',
      rotationOrder: order,
      currentAssignee: assignee,
      dueDate: dueDate || new Date(),
    });

    res.status(201).json({ success: true, data: chore });
  } catch (error) {
    next(error);
  }
};

export const updateChore = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, icon, frequency, rotationOrder, currentAssignee, dueDate } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (icon !== undefined) updates.icon = icon;
    if (frequency !== undefined) updates.frequency = frequency;
    if (rotationOrder !== undefined) updates.rotationOrder = rotationOrder;
    if (currentAssignee !== undefined) updates.currentAssignee = currentAssignee;
    if (dueDate !== undefined) updates.dueDate = dueDate;

    const updated = await Chore.findOneAndUpdate(
      { _id: id, apartmentId: req.user.apartmentId },
      updates,
      { returnDocument: 'after', runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Chore not found' });
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteChore = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Chore.findOneAndDelete({
      _id: id,
      apartmentId: req.user.apartmentId,
    });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Chore not found' });
    }

    res.status(200).json({ success: true, message: 'Chore deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const completeChore = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { completedBy } = req.body || {};

    const chore = await Chore.findOne({
      _id: id,
      apartmentId: req.user.apartmentId,
    });
    if (!chore) {
      return res.status(404).json({ success: false, message: 'Chore not found' });
    }

    const actor = completedBy || chore.currentAssignee;

    chore.history.push({
      completedBy: actor,
      completedAt: new Date(),
    });

    if (chore.rotationOrder && chore.rotationOrder.length > 1) {
      const currentIndex = chore.rotationOrder.indexOf(chore.currentAssignee);
      const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % chore.rotationOrder.length;
      chore.currentAssignee = chore.rotationOrder[nextIndex];
    }

    chore.dueDate = getNextDueDate(chore.dueDate, chore.frequency);
    await chore.save();

    res.status(200).json({ success: true, data: chore });
  } catch (error) {
    next(error);
  }
};
