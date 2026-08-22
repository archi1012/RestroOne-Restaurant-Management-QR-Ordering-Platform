import Table from '../models/Table.js';
import QRCode from 'qrcode';

export const getTables = async (req, res) => {
  const tables = await Table.find({ restaurant: req.params.restaurantId }).sort('number');
  res.json(tables);
};

// Public QR context lookup. It verifies that the table really belongs to the URL restaurant.
export const getTableContext = async (req, res) => {
  const table = await Table.findOne({ _id: req.params.tableId, restaurant: req.params.restaurantId });
  if (!table) return res.status(404).json({ message: 'Table not found for this restaurant' });
  res.json(table);
};

export const createTable = async (req, res) => {
  const { number, capacity } = req.body;
  const menuUrl = `${process.env.CLIENT_URL}/r/${req.params.restaurantId}/table/PLACEHOLDER`;
  const table = await Table.create({ restaurant: req.params.restaurantId, number, capacity });
  table.qrCode = await QRCode.toDataURL(menuUrl.replace('PLACEHOLDER', table._id));
  await table.save();
  res.status(201).json(table);
};

export const updateTable = async (req, res) => {
  const table = await Table.findOneAndUpdate(
    { _id: req.params.tableId, restaurant: req.params.restaurantId },
    req.body,
    { new: true }
  );
  res.json(table);
};

export const deleteTable = async (req, res) => {
  await Table.findOneAndDelete({ _id: req.params.tableId, restaurant: req.params.restaurantId });
  res.json({ message: 'Table deleted' });
};
