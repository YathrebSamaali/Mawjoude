// src/admin/components/forms/AdminForm.jsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productSchema, categorySchema, customerSchema } from '../../validation/adminSchemas';
import { useAdminError } from '../../hooks/shared/useAdminError';

/**
 * Composant de formulaire admin générique avec validation react-hook-form + zod
 * 
 * @param {Object} props
 * @param {Object} props.schema - Schéma de validation zod
 * @param {Function} props.onSubmit - Fonction appelée lors de la soumission
 * @param {Object} props.defaultValues - Valeurs par défaut du formulaire
 * @param {Array} props.fields - Configuration des champs du formulaire
 * @param {string} props.submitLabel - Label du bouton de soumission
 * @param {boolean} props.loading - État de chargement
 */
export function AdminForm({ 
  schema, 
  onSubmit, 
  defaultValues = {}, 
  fields = [],
  submitLabel = 'Enregistrer',
  loading = false
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const { handleError, handleSuccess } = useAdminError();

  const onFormSubmit = async (data) => {
    try {
      await onSubmit(data);
      handleSuccess('Enregistrement réussi');
      reset();
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="admin-form">
      {fields.map((field) => (
        <div key={field.name} className="admin-form-group">
          <label htmlFor={field.name} className="admin-form-label">
            {field.label}
            {field.required && <span className="required">*</span>}
          </label>
          
          {field.type === 'select' ? (
            <select
              id={field.name}
              {...register(field.name)}
              className={`admin-form-select ${errors[field.name] ? 'error' : ''}`}
              disabled={loading}
            >
              {field.placeholder && (
                <option value="">{field.placeholder}</option>
              )}
              {field.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : field.type === 'textarea' ? (
            <textarea
              id={field.name}
              {...register(field.name)}
              className={`admin-form-input ${errors[field.name] ? 'error' : ''}`}
              placeholder={field.placeholder}
              rows={field.rows || 4}
              disabled={loading}
            />
          ) : field.type === 'checkbox' ? (
            <input
              id={field.name}
              type="checkbox"
              {...register(field.name)}
              className={`admin-form-checkbox ${errors[field.name] ? 'error' : ''}`}
              disabled={loading}
            />
          ) : (
            <input
              id={field.name}
              type={field.type || 'text'}
              {...register(field.name)}
              className={`admin-form-input ${errors[field.name] ? 'error' : ''}`}
              placeholder={field.placeholder}
              disabled={loading}
            />
          )}
          
          {errors[field.name] && (
            <span className="admin-form-error">
              {errors[field.name].message}
            </span>
          )}
          
          {field.description && (
            <span className="admin-form-description">
              {field.description}
            </span>
          )}
        </div>
      ))}
      
      <div className="admin-form-actions">
        <button
          type="submit"
          className="btn-primary"
          disabled={loading || isSubmitting}
        >
          {loading || isSubmitting ? 'Chargement...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

/**
 * Exemple d'utilisation pour un formulaire de produit
 */
export function ProductForm({ onSubmit, defaultValues, loading }) {
  const fields = [
    {
      name: 'name',
      label: 'Nom du produit',
      type: 'text',
      placeholder: 'Entrez le nom du produit',
      required: true,
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Décrivez le produit',
      required: true,
      rows: 5,
    },
    {
      name: 'price',
      label: 'Prix (€)',
      type: 'number',
      placeholder: '0.00',
      required: true,
    },
    {
      name: 'stock',
      label: 'Stock',
      type: 'number',
      placeholder: '0',
      required: true,
    },
    {
      name: 'categoryId',
      label: 'Catégorie',
      type: 'select',
      placeholder: 'Sélectionnez une catégorie',
      required: true,
      options: [
        { value: 1, label: 'Électronique' },
        { value: 2, label: 'Vêtements' },
        { value: 3, label: 'Alimentation' },
      ],
    },
    {
      name: 'imageUrl',
      label: 'URL de l\'image',
      type: 'url',
      placeholder: 'https://example.com/image.jpg',
    },
    {
      name: 'active',
      label: 'Actif',
      type: 'checkbox',
      description: 'Cochez pour rendre le produit visible',
    },
  ];

  return (
    <AdminForm
      schema={productSchema}
      onSubmit={onSubmit}
      defaultValues={defaultValues}
      fields={fields}
      submitLabel="Enregistrer le produit"
      loading={loading}
    />
  );
}

/**
 * Exemple d'utilisation pour un formulaire de catégorie
 */
export function CategoryForm({ onSubmit, defaultValues, loading }) {
  const fields = [
    {
      name: 'name',
      label: 'Nom de la catégorie',
      type: 'text',
      placeholder: 'Entrez le nom de la catégorie',
      required: true,
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Décrivez la catégorie',
      rows: 3,
    },
    {
      name: 'parentId',
      label: 'Catégorie parente',
      type: 'select',
      placeholder: 'Sélectionnez une catégorie parente',
      options: [
        { value: 1, label: 'Électronique' },
        { value: 2, label: 'Vêtements' },
      ],
    },
    {
      name: 'imageUrl',
      label: 'URL de l\'image',
      type: 'url',
      placeholder: 'https://example.com/image.jpg',
    },
    {
      name: 'active',
      label: 'Actif',
      type: 'checkbox',
    },
  ];

  return (
    <AdminForm
      schema={categorySchema}
      onSubmit={onSubmit}
      defaultValues={defaultValues}
      fields={fields}
      submitLabel="Enregistrer la catégorie"
      loading={loading}
    />
  );
}

/**
 * Exemple d'utilisation pour un formulaire de client
 */
export function CustomerForm({ onSubmit, defaultValues, loading }) {
  const fields = [
    {
      name: 'firstName',
      label: 'Prénom',
      type: 'text',
      placeholder: 'Entrez le prénom',
      required: true,
    },
    {
      name: 'lastName',
      label: 'Nom',
      type: 'text',
      placeholder: 'Entrez le nom',
      required: true,
    },
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      placeholder: 'client@example.com',
      required: true,
    },
    {
      name: 'phone',
      label: 'Téléphone',
      type: 'tel',
      placeholder: '+33 6 12 34 56 78',
    },
    {
      name: 'address.street',
      label: 'Adresse',
      type: 'text',
      placeholder: '123 Rue de la Paix',
    },
    {
      name: 'address.city',
      label: 'Ville',
      type: 'text',
      placeholder: 'Paris',
    },
    {
      name: 'address.postalCode',
      label: 'Code postal',
      type: 'text',
      placeholder: '75001',
    },
    {
      name: 'address.country',
      label: 'Pays',
      type: 'text',
      placeholder: 'France',
    },
    {
      name: 'active',
      label: 'Actif',
      type: 'checkbox',
    },
  ];

  return (
    <AdminForm
      schema={customerSchema}
      onSubmit={onSubmit}
      defaultValues={defaultValues}
      fields={fields}
      submitLabel="Enregistrer le client"
      loading={loading}
    />
  );
}

export default AdminForm;
