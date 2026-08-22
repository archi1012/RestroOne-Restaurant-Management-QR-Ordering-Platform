import { createContext, useContext, useReducer } from 'react';

const CartContext = createContext(null);

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD': {
      const existing = state.items.find((i) => i._id === action.item._id);
      if (existing) {
        return { ...state, items: state.items.map((i) => i._id === action.item._id ? { ...i, qty: i.qty + 1 } : i) };
      }
      return { ...state, items: [...state.items, { ...action.item, qty: 1 }] };
    }
    case 'REMOVE':
      return { ...state, items: state.items.filter((i) => i._id !== action.id) };
    case 'UPDATE_QTY':
      return { ...state, items: state.items.map((i) => i._id === action.id ? { ...i, qty: action.qty } : i).filter((i) => i.qty > 0) };
    case 'CLEAR':
      return { items: [], restaurantId: null };
    case 'SET_RESTAURANT':
      return { items: [], restaurantId: action.restaurantId };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [cart, dispatch] = useReducer(cartReducer, { items: [], restaurantId: null });

  const total = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = cart.items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider value={{ cart, dispatch, total, count }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
