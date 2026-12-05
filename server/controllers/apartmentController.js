import { Apartment } from '../models/Apartment.js';
import { User } from '../models/User.js';
import { Chore } from '../models/Chore.js';

// Generate Code
const generateCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'TURNO-';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Helper: remove a departed member from all chore rotations
const cleanupMemberChores = async (apartmentId, removedName, remainingMembers) => {
  const chores = await Chore.find({ apartmentId });
  const fallbackName = remainingMembers[0]?.name || 'Unassigned';

  for (const chore of chores) {
    let changed = false;

    const nextOrder = (chore.rotationOrder || []).filter(
      (n) => n.toLowerCase() !== removedName.toLowerCase()
    );
    if (nextOrder.length !== (chore.rotationOrder || []).length) {
      chore.rotationOrder = nextOrder;
      changed = true;
    }

    if (chore.currentAssignee?.toLowerCase() === removedName.toLowerCase()) {
      chore.currentAssignee = nextOrder[0] || fallbackName;
      changed = true;
    }

    if (changed) await chore.save();
  }
};

// Create Apartment
export const createApartment = async (req, res, next) => {
  try {
    const { name, members, code } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Apartment name is required' });
    }

    const finalCode = (code || generateCode()).toUpperCase().trim();

    const existing = await Apartment.findOne({ code: finalCode });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Apartment code already exists' });
    }

    const initialMembers = (members || []).map((m, idx) =>
      idx === 0 ? { ...m, userId: req.user._id } : m
    );

    const apartment = await Apartment.create({
      name,
      code: finalCode,
      ownerId: req.user._id,
      members: initialMembers,
    });

    await User.findByIdAndUpdate(req.user._id, { apartmentId: apartment._id });

    res.status(201).json({ success: true, data: apartment });
  } catch (error) {
    next(error);
  }
};

// Join Apartment Via Code
export const joinApartmentByCode = async (req, res, next) => {
  try {
    const { code, memberName, avatarColor } = req.body;

    if (!code || !memberName) {
      return res.status(400).json({
        success: false,
        message: 'Apartment code and member name are required',
      });
    }

    const apartment = await Apartment.findOne({ code: code.toUpperCase().trim() });
    if (!apartment) {
      return res.status(404).json({ success: false, message: 'Apartment not found with this code' });
    }

    const memberExists = apartment.members.some(
      (m) => m.name.toLowerCase() === memberName.trim().toLowerCase()
    );

    if (!memberExists) {
      apartment.members.push({
        name: memberName.trim(),
        avatarColor: avatarColor || '#F472B6',
        userId: req.user._id,
      });
      await apartment.save();
    }

    await User.findByIdAndUpdate(req.user._id, { apartmentId: apartment._id });

    res.status(200).json({ success: true, data: apartment });
  } catch (error) {
    next(error);
  }
};

export const getApartmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!req.user.apartmentId || req.user.apartmentId.toString() !== id) {
      return res.status(403).json({ success: false, message: 'Forbidden: not your apartment' });
    }

    const apartment = await Apartment.findById(id);
    if (!apartment) {
      return res.status(404).json({ success: false, message: 'Apartment not found' });
    }

    res.status(200).json({ success: true, data: apartment });
  } catch (error) {
    next(error);
  }
};

// Owner removes a roommate
export const removeMember = async (req, res, next) => {
  try {
    const { id, memberId } = req.params;

    if (!req.user.apartmentId || req.user.apartmentId.toString() !== id) {
      return res.status(403).json({ success: false, message: 'Forbidden: not your apartment' });
    }

    const apartment = await Apartment.findById(id);
    if (!apartment) {
      return res.status(404).json({ success: false, message: 'Apartment not found' });
    }

    const isOwner = apartment.ownerId
      ? apartment.ownerId.toString() === req.user._id.toString()
      : apartment.members[0]?.name.toLowerCase() === req.user.name.toLowerCase();

    if (!isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Only the apartment owner can remove members',
      });
    }

    const target = apartment.members.id(memberId);
    if (!target) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const isSelf =
      (target.userId && target.userId.toString() === req.user._id.toString()) ||
      target.name.toLowerCase() === req.user.name.toLowerCase();

    if (isSelf) {
      return res.status(400).json({
        success: false,
        message: 'Use Leave Apartment to remove yourself',
      });
    }

    const removedName = target.name;
    const removedUserId = target.userId;

    apartment.members.pull(memberId);
    await apartment.save();

    if (removedUserId) {
      await User.findByIdAndUpdate(removedUserId, { apartmentId: null });
    } else {
      await User.findOneAndUpdate(
        { apartmentId: apartment._id, name: removedName },
        { apartmentId: null }
      );
    }

    await cleanupMemberChores(apartment._id, removedName, apartment.members);

    res.status(200).json({ success: true, data: apartment });
  } catch (error) {
    next(error);
  }
};

// Member leaves apartment
export const leaveApartment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!req.user.apartmentId || req.user.apartmentId.toString() !== id) {
      return res.status(403).json({ success: false, message: 'Forbidden: not your apartment' });
    }

    const apartment = await Apartment.findById(id);
    if (!apartment) {
      return res.status(404).json({ success: false, message: 'Apartment not found' });
    }

    const myMember = apartment.members.find(
      (m) =>
        (m.userId && m.userId.toString() === req.user._id.toString()) ||
        m.name.toLowerCase() === req.user.name.toLowerCase()
    );

    const removedName = myMember?.name || req.user.name;

    if (myMember) {
      apartment.members.pull(myMember._id);
    }

    if (
      apartment.ownerId &&
      apartment.ownerId.toString() === req.user._id.toString()
    ) {
      apartment.ownerId = apartment.members[0]?.userId || null;
    }

    await apartment.save();
    await User.findByIdAndUpdate(req.user._id, { apartmentId: null });
    await cleanupMemberChores(apartment._id, removedName, apartment.members);

    res.status(200).json({ success: true, message: 'You have left the apartment' });
  } catch (error) {
    next(error);
  }
};
