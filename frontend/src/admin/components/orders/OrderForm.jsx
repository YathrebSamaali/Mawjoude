// src/admin/components/orders/OrderForm.jsx
import React, { useState } from 'react';
import { X, Save, User, Package, CreditCard, Calendar, MapPin, Phone, Mail } from 'lucide-react';
import './OrderForm.css';
import { formatPrice } from '../../../shared/utils/formatters';

export default function OrderForm({ 
  initialData = null,
  onSubmit,
  onCancel,
  loading = false
}) {
  const [formData, setFormData] = useState({
    customer: initialData?.customer || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    address: initialData?.address || '',
    city: initialData?.city || '',
    zipCode: initialData?.zipCode || '',
    items: initialData?.items || [{ name: '', quantity: 1, price: '' }],
    paymentMethod: initialData?.paymentMethod || 'Carte bancaire',
    status: initialData?.status || 'En attente',
    notes: initialData?.notes || '',
  });

  const [errors, setErrors] = useState({});

  const paymentMethods = ['Carte bancaire', 'PayPal', 'Virement', 'Espèces'];
  const statuses = ['En attente', 'En préparation', 'Expédiée', 'Livrée', 'Annulée'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData(prev => ({ ...prev, items: newItems }));
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { name: '', quantity: 1, price: '' }]
    }));
  };

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      setFormData(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
      }));
    }
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => {
      const qty = parseFloat(item.quantity) || 0;
      const price = parseFloat(item.price) || 0;
      return sum + (qty * price);
    }, 0);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.customer.trim()) newErrors.customer = 'Le nom du client est requis';
    if (!formData.email.trim()) newErrors.email = 'L\'email est requis';
    if (!formData.address.trim()) newErrors.address = 'L\'adresse est requise';
    if (formData.items.some(item => !item.name.trim())) {
      newErrors.items = 'Tous les articles doivent avoir un nom';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit?.({ ...formData, total: calculateTotal() });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="order-form">
      <div className="form-grid">
        {/* Informations client */}
        <div className="form-section">
          <h4 className="section-title">
            <User size={18} />
            Informations client
          </h4>
          <div className="form-group">
            <label>Nom complet <span className="required">*</span></label>
            <input
              type="text"
              name="customer"
              value={formData.customer}
              onChange={handleChange}
              placeholder="Ex: Jean Dupont"
              className={errors.customer ? 'error' : ''}
            />
            {errors.customer && <span className="error-text">{errors.customer}</span>}
          </div>
          <div className="form-group">
            <label>Email <span className="required">*</span></label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="client@email.com"
              className={errors.email ? 'error' : ''}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>
          <div className="form-group">
            <label>Téléphone</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+33 6 12 34 56 78"
            />
          </div>
          <div className="form-group">
            <label>Adresse <span className="required">*</span></label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="12 rue de Paris"
              className={errors.address ? 'error' : ''}
            />
            {errors.address && <span className="error-text">{errors.address}</span>}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Ville</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Paris"
              />
            </div>
            <div className="form-group">
              <label>Code postal</label>
              <input
                type="text"
                name="zipCode"
                value={formData.zipCode}
                onChange={handleChange}
                placeholder="75001"
              />
            </div>
          </div>
        </div>

        {/* Articles */}
        <div className="form-section">
          <h4 className="section-title">
            <Package size={18} />
            Articles
          </h4>
          {formData.items.map((item, index) => (
            <div key={index} className="item-row">
              <div className="item-fields">
                <div className="form-group item-name">
                  <label>Article {index + 1}</label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                    placeholder="Nom de l'article"
                  />
                </div>
                <div className="form-group item-qty">
                  <label>Qté</label>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    min="1"
                  />
                </div>
                <div className="form-group item-price">
                  <label>Prix</label>
                  <input
                    type="number"
                    value={item.price}
                    onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                </div>
                <button
                  type="button"
                  className="remove-item"
                  onClick={() => removeItem(index)}
                  disabled={formData.items.length === 1}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
          <button type="button" className="add-item" onClick={addItem}>
            + Ajouter un article
          </button>
          {errors.items && <span className="error-text">{errors.items}</span>}
          
          <div className="order-total">
            <span>Total</span>
            <span className="total-amount">{formatPrice(calculateTotal())}</span>
          </div>
        </div>

        {/* Informations supplémentaires */}
        <div className="form-section full-width">
          <div className="form-row">
            <div className="form-group">
              <label>Méthode de paiement</label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
              >
                {paymentMethods.map(method => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Statut</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Informations supplémentaires..."
              rows="2"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="form-actions">
        <button type="button" className="btn-cancel" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn-submit" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" />
              Enregistrement...
            </>
          ) : (
            <>
              <Save size={18} />
              {initialData ? 'Mettre à jour' : 'Créer la commande'}
            </>
          )}
        </button>
      </div>

      
    </form>
  );
}