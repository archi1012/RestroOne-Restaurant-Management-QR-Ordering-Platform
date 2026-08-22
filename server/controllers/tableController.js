import Table from '../models/Table.js';
import QRCode from 'qrcode';

export const getTables = async (req, res) => {
  const tables = await Table.find({ restaurant: req.params.restaurantId }).sort('number');
  res.json(tables);
};

export const createTable = async (req, res) => {
  const { number, capacity } = req.body;
  const menuUrl = `${process.env.CLIENT_URL}/menu/${req.params.restaurantId}?table=${number}`;
  const qrCode = await QRCode.toDataURL(menuUrl);
  const table = await Table.create({ restaurant: req.params.restaurantId, number, capacity, qrCode });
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
