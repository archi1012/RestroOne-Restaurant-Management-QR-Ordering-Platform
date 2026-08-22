import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

const EMPTY = { name: '', category: '', price: '', description: '', image: '', isVeg: false };

const MenuManagement = () => {
  const { user } = useAuth();
  const rid = user?.restaurant?._id;
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);

  const fetchMenu = () => api.get(`/restaurants/${rid}/menu`).then((r) => {
    setItems(r.data);
    setCategories([...new Set(r.data.map((i) => i.category))]);
  });

  useEffect(() => { if (rid) fetchMenu(); }, [rid]);

  const openAdd = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = (item) => { setForm({ ...item, price: item.price.toString() }); setModal(item); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') {
        await api.post(`/restaurants/${rid}/menu`, { ...form, price: +form.price });
        toast.success('Item added');
      } else {
        await api.put(`/restaurants/${rid}/menu/${modal._id}`, { ...form, price: +form.price });
        toast.success('Item updated');
      }
      setModal(null);
      fetchMenu();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving item');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return;
    await api.delete(`/restaurants/${rid}/menu/${id}`);
    toast.success('Deleted');
    fetchMenu();
  };

  const toggleAvail = async (id) => {
    await api.patch(`/restaurants/${rid}/menu/${id}/toggle`);
    fetchMenu();
  };

  const grouped = categories.reduce((acc, cat) => {
    acc[cat] = items.filter((i) => i.category === cat);
    return acc;
  }, {});

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-heading">Menu Management</h2>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <PlusIcon className="w-4 h-4" /> Add Item
        </button>
      </div>

      {Object.entries(grouped).map(([cat, catItems]) => (
        <div key={cat} className="mb-8">
          <h3 className="text-lg font-semibold text-brand mb-3">{cat}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {catItems.map((item) => (
              <div key={item._id} className="card flex flex-col gap-2">
                {item.image && <img src={item.image} alt={item.name} className="w-full h-36 object-cover rounded-lg" />}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-heading">{item.name}</p>
                    <p className="text-sm text-muted">{item.description}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${item.isVeg ? 'bg-badge-successBg text-badge-successText' : 'bg-badge-errorBg text-badge-errorText'}`}>
                    {item.isVeg ? 'Veg' : 'Non-Veg'}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-brand font-bold">₹{item.price}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleAvail(item._id)}
                      className={`text-xs px-2 py-1 rounded-full transition-colors ${item.isAvailable ? 'bg-badge-successBg text-badge-successText' : 'bg-border text-muted'}`}>
                      {item.isAvailable ? 'Available' : 'Unavailable'}
                    </button>
                    <button onClick={() => openEdit(item)} className="text-muted hover:text-heading transition-colors"><PencilIcon className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(item._id)} className="text-muted hover:text-badge-errorText transition-colors"><TrashIcon className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {items.length === 0 && (
        <div className="text-center py-20 text-muted">No menu items yet. Add your first item!</div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Add Menu Item' : 'Edit Menu Item'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave} className="space-y-3">
            <input className="input" placeholder="Item Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="input" placeholder="Category (e.g. Starters)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
            <input className="input" type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required min="0" />
            <textarea className="input resize-none" rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input className="input" placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            <label className="flex items-center gap-2 text-sm text-heading cursor-pointer">
              <input type="checkbox" checked={form.isVeg} onChange={(e) => setForm({ ...form, isVeg: e.target.checked })} className="accent-badge-successText" />
              Vegetarian
            </label>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1">Save</button>
              <button type="button" className="btn-ghost flex-1" onClick={() => setModal(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default MenuManagement;
