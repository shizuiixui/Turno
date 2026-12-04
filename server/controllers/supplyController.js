import { Supply } from '../models/Supply.js';

// Get Supplies
export const getSupplies = async (req, res, next) => {
  try {
    const apartmentId = req.user.apartmentId;
    if (!apartmentId) {
      return res.status(400).json({ success: false, message: 'User does not belong to an apartment' });
    }

    const supplies = await Supply.find({ apartmentId }).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, data: supplies });
  } catch (error) {
    next(error);
  }
};

// Create Supply
export const createSupply = async (req, res, next) => {
  try {
    const apartmentId = req.user.apartmentId;
    const { name, category, status } = req.body;

    if (!apartmentId || !name) {
      return res.status(400).json({
        success: false,
        message: 'apartmentId and name are required',
      });
    }

    const supply = await Supply.create({
      apartmentId,
      name,
      category: category || 'General',
      status: status || 'in_stock',
    });

    res.status(201).json({ success: true, data: supply });
  } catch (error) {
    next(error);
  }
};

// Update Supply
export const updateSupply = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, category, status } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (category !== undefined) updates.category = category;
    if (status !== undefined) updates.status = status;

    const updated = await Supply.findOneAndUpdate(
      { _id: id, apartmentId: req.user.apartmentId },
      updates,
      { returnDocument: 'after', runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Supply item not found' });
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

export const restockSupply = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { restockedBy } = req.body || {};

    const supply = await Supply.findOne({
      _id: id,
      apartmentId: req.user.apartmentId,
    });
    if (!supply) {
      return res.status(404).json({ success: false, message: 'Supply item not found' });
    }

    supply.status = 'in_stock';
    supply.lastRestockedBy = restockedBy || req.user.name || 'Roommate';
    supply.lastRestockedAt = new Date();

    await supply.save();

    res.status(200).json({ success: true, data: supply });
  } catch (error) {
    next(error);
  }
};

export const deleteSupply = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Supply.findOneAndDelete({
      _id: id,
      apartmentId: req.user.apartmentId,
    });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Supply item not found' });
    }

    res.status(200).json({ success: true, message: 'Supply item deleted successfully' });
  } catch (error) {
    next(error);
  }
};
