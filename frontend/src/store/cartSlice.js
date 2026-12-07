import { createSlice } from '@reduxjs/toolkit';
import { logout } from './authSlice';

const saved = JSON.parse(localStorage.getItem('cart') || 'null');

const cartSlice = createSlice({
  name: 'cart',
  initialState: saved || { items: [], prescriptionId: null, userId: null },
  reducers: {
    // A cart belongs to one user
    setOwner(state, { payload }) {
      if (state.userId !== payload) return { items: [], prescriptionId: null, userId: payload };
    },
    addItem(state, { payload: { medicine, quantity = 1 } }) {
      const item = state.items.find((i) => i.id === medicine.id);
      const { id, name, price, stock } = medicine;
      if (item) item.quantity = Math.min(item.quantity + quantity, stock);
      else if (stock > 0) state.items.push({ id, name, price, stock, quantity: Math.min(quantity, stock) });
    },
    setQuantity(state, { payload: { id, quantity } }) {
      const item = state.items.find((i) => i.id === id);
      if (item) item.quantity = Math.max(1, quantity);
    },
    removeItem(state, { payload }) {
      state.items = state.items.filter((i) => i.id !== payload);
    },
    setPrescription(state, { payload }) {
      state.prescriptionId = payload;
    },
    clearCart(state) {
      state.items = [];
      state.prescriptionId = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logout, () => ({ items: [], prescriptionId: null, userId: null }));
  },
});

export const { setOwner, addItem, setQuantity, removeItem, setPrescription, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
