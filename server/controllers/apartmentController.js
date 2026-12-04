import { Apartment } from '../models/Apartment.js';
import { User } from '../models/User.js';

// Generate Code
const generateCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'TURNO-';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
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

    const apartment = await Apartment.create({
      name,
      code: finalCode,
      members: members || [],
    });

    if (userId) {
      await User.findByIdAndUpdate(req.user._id, { apartmentId: apartment._id });
    }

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
