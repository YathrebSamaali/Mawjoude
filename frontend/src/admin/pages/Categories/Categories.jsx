// src/admin/pages/Categories/Categories.jsx (Partie formulaire améliorée)

import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  PlusCircle, Search, Tag, Layers, Archive, X,
  AlertCircle, CheckCircle, Image, Link, Info, Save, FileText,
  ChevronLeft, ChevronRight, Download, RefreshCw, Eye, List, CheckCircle2, Trash2, Plus
} from 'lucide-react';
import { useToast } from '../../../shared/contexts/ToastContext';
import adminService from '../../../services/adminService';
import { mapCategoryToRow } from './categoriesMapper';
import { downloadCsv, downloadExcel, downloadJson } from '../../utils/tableActions';
import AdminPagination from '../../components/shared/AdminPagination';
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import AdminButton from '../../components/shared/AdminButton';
import AdminInput from '../../components/shared/AdminInput';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminFilterButton from '../../components/shared/AdminFilterButton';
import AdminFilterPanel from '../../components/shared/AdminFilterPanel';
import AdminActionButtons from '../../components/shared/AdminActionButtons';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminNotes from '../../components/shared/AdminNotes';
import AdminStatusSwitch from '../../components/shared/AdminStatusSwitch';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import Switch from '../../../shared/components/ui/Switch';
import useCategories from '../../hooks/categories/useCategories';
import { useStatusToggle } from '../../hooks/shared/useStatusToggle';
import './Categories.css';
import '../../components/products/ProductForm.css';
import '../../styles/admin-status-toggle.css';
import TruncatedTableCell from './TruncatedTableCell';

// ===== CONSTANTES =====
const CATEGORY_TYPES = {
  MAIN: 'main',
  SUB: 'sub'
};

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tous les statuts' },
  { value: 'active', label: 'Actives' },
  { value: 'inactive', label: 'Inactives' }
];

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

// ===== COMPOSANT PRINCIPAL =====
export default function Categories() {
  const { t } = useTranslation();
  const { toggleCategoryStatus, isLoading: isStatusLoading } = useStatusToggle();
  
  const {
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    categories,
    setCategories,
    loading,
    error,
    filteredCategories,
    pagination,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    loadCategories,
  } = useCategories();

  // ===== ÉTATS =====
  const [localError, setLocalError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const { toast } = useToast();
  const [drawerCategory, setDrawerCategory] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingCategory, setPendingCategory] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [currentStep, setCurrentStep] = useState(1);
  const formRef = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const refreshCategories = () => {
    toast(t('common.refresh'), 'success');
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const steps = [
    { number: 1, title: t('categories.step1') },
    { number: 2, title: t('categories.step2') },
    { number: 3, title: t('categories.step3') },
  ];

  // ===== FORMULAIRE =====
  const initialFormData = {
    name: '',
    slug: '',
    description: '',
    imageUrl: '',
    parentId: '',
    categoryType: CATEGORY_TYPES.MAIN,
    displayOrder: 0,
    active: true,
  };

  const [formData, setFormData] = useState(initialFormData);

  // ===== VALIDATION =====
  const validateStep = useCallback((stepNumber) => {
    const stepErrors = {};

    if (stepNumber === 1) {
      if (!formData.name?.trim()) stepErrors.name = t('categories.errorNameRequired');
      else if (formData.name.trim().length < 2) stepErrors.name = t('categories.errorNameMin');
      else if (formData.name.trim().length > 100) stepErrors.name = t('categories.errorNameMax');
      
      if (formData.slug && !/^[a-z0-9-]+$/.test(formData.slug)) {
        stepErrors.slug = t('categories.errorSlug');
      }

      if (formData.categoryType === CATEGORY_TYPES.SUB && !formData.parentId) {
        stepErrors.parentId = t('categories.errorParentRequired');
      }
    }

    setFormErrors(prev => ({ ...prev, ...stepErrors }));
    return Object.keys(stepErrors).length === 0;
  }, [formData.categoryType, formData.name, formData.slug, formData.parentId]);

  const validateField = useCallback((field, value) => {
    const errors = {};

    switch (field) {
      case 'name':
        if (!value || value.trim().length < 2) {
          errors.name = t('categories.errorNameMin');
        } else if (value.trim().length > 100) {
          errors.name = t('categories.errorNameMax');
        }
        break;

      case 'slug':
        if (value && !/^[a-z0-9-]+$/.test(value)) {
          errors.slug = t('categories.errorSlug');
        }
        break;

      case 'parentId':
        if (formData.categoryType === CATEGORY_TYPES.SUB && !value) {
          errors.parentId = t('categories.errorParentRequired');
        }
        break;

      default:
        break;
    }

    return errors;
  }, [formData.categoryType]);

  const validateForm = useCallback(() => {
    const errors = {};
    const fields = ['name', 'slug', 'parentId'];
    
    fields.forEach(field => {
      const fieldErrors = validateField(field, formData[field]);
      Object.assign(errors, fieldErrors);
    });

    // Validation supplémentaire
    if (!formData.name?.trim()) {
      errors.name = t('categories.errorNameRequired');
    }

    if (formData.categoryType === CATEGORY_TYPES.SUB && !formData.parentId) {
      errors.parentId = t('categories.errorParentRequired');
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData, validateField]);

  // ===== GESTIONNAIRES DE FORMULAIRE =====
  const handleFieldChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setTouchedFields(prev => ({ ...prev, [field]: true }));
    
    // Validation en temps réel
    const fieldErrors = validateField(field, value);
    setFormErrors(prev => ({ ...prev, ...fieldErrors }));
    
    // Génération automatique du slug
    if (field === 'name' && !formData.slug && !editingCategory) {
      const generatedSlug = value
        .toString()
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      
      if (generatedSlug) {
        setFormData(prev => ({ ...prev, slug: generatedSlug }));
      }
    }
  }, [validateField, formData.slug, editingCategory]);

  const handleBlur = useCallback((field) => {
    setTouchedFields(prev => ({ ...prev, [field]: true }));
    const fieldErrors = validateField(field, formData[field]);
    setFormErrors(prev => ({ ...prev, ...fieldErrors }));
  }, [validateField, formData]);

  // ===== FILTRES ET PAGINATION =====
  useEffect(() => { setCurrentPage(1); }, [searchTerm, filterStatus, pageSize, setCurrentPage]);

  const byId = useMemo(() => new Map(categories.map((c) => [c.backendId, c])), [categories]);
  
  const rootCategories = useMemo(
    () => categories.filter((category) => !category.parentId || !byId.has(category.parentId)),
    [categories, byId]
  );
  
  const parentCategoryOptions = useMemo(
    () => rootCategories.filter((category) => category.backendId !== editingCategory?.backendId),
    [rootCategories, editingCategory]
  );

  const filteredRootCategories = useMemo(() => {
    return [...filteredCategories]
      .filter((category) => !category.parentId || !byId.has(category.parentId))
      .map(category => ({
        ...category,
        subCategories: categories
          .filter(cat => cat.parentId === category.backendId)
          .map(cat => cat.name)
          .sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }))
      }))
      .sort((a, b) => {
        const orderA = Number.isFinite(a.displayOrder) ? a.displayOrder : 0;
        const orderB = Number.isFinite(b.displayOrder) ? b.displayOrder : 0;
        if (orderA !== orderB) return orderA - orderB;
        return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
      });
  }, [filteredCategories, byId, categories]);

  const rootPagination = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return {
      items: filteredRootCategories.slice(startIndex, endIndex),
      totalPages: Math.ceil(filteredRootCategories.length / pageSize),
      currentPage,
      totalItems: filteredRootCategories.length
    };
  }, [filteredRootCategories, currentPage, pageSize]);

  // ===== SOUS-CATÉGORIES =====
  const subcategoriesForDrawer = useMemo(() => {
    if (!drawerCategory) return [];
    return categories
      .filter((category) => category.parentId === drawerCategory.backendId)
      .sort((a, b) => {
        const orderA = Number.isFinite(a.displayOrder) ? a.displayOrder : 0;
        const orderB = Number.isFinite(b.displayOrder) ? b.displayOrder : 0;
        if (orderA !== orderB) return orderA - orderB;
        return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
      });
  }, [categories, drawerCategory]);

  // ===== MODALES =====
  const openModal = useCallback((category = null) => {
    setFormErrors({});
    setTouchedFields({});
    setCurrentStep(1);
    setImageFile(null);
    setImagePreview(null);
    setDragActive(false);
    setCompressing(false);
    
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name,
        slug: category.slug || '',
        description: category.description || '',
        imageUrl: category.imageUrl || '',
        parentId: category.parentId ? String(category.parentId) : '',
        categoryType: category.parentId ? CATEGORY_TYPES.SUB : CATEGORY_TYPES.MAIN,
        displayOrder: category.displayOrder ?? 0,
        active: category.active ?? true,
      });
      if (category.imageUrl) {
        setImagePreview(category.imageUrl);
      }
    } else {
      setEditingCategory(null);
      setFormData(initialFormData);
    }
    
    setShowModal(true);
  }, []);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setFormErrors({});
    setTouchedFields({});
    setLocalError('');
    setSuccess('');
    setCurrentStep(1);
    setTimeout(() => {
      setEditingCategory(null);
      setFormData(initialFormData);
    }, 300);
  }, []);

  const openSubcategoryDrawer = useCallback((category) => {
    setDrawerCategory(category);
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerCategory(null);
  }, []);

  const openAddSubcategory = useCallback((parentCategory) => {
    setEditingCategory(null);
    setFormData({
      ...initialFormData,
      parentId: String(parentCategory.backendId),
      categoryType: CATEGORY_TYPES.SUB,
    });
    setShowModal(true);
    setDrawerCategory(null);
  }, []);

  // ===== SOUMISSION =====
  const generateSlug = useCallback((name) => {
    if (!name) return '';
    return name
      .toString()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }, []);

  const isSlugDuplicate = useCallback((slug) => {
    if (!slug) return false;
    return categories.some(c => c.slug === slug && (!editingCategory || c.backendId !== editingCategory.backendId));
  }, [categories, editingCategory]);

  const generateUniqueSlug = useCallback((name) => {
    const baseSlug = generateSlug(name);
    if (!baseSlug) return '';

    let candidate = baseSlug;
    let suffix = 1;

    while (isSlugDuplicate(candidate)) {
      candidate = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    return candidate;
  }, [generateSlug, isSlugDuplicate]);

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();
    
    // Validation
    if (!validateForm()) {
      // Focus premier champ en erreur
      const firstError = Object.keys(formErrors)[0];
      if (firstError) {
        const field = formRef.current?.querySelector(`[name="${firstError}"]`);
        if (field) field.focus();
      }
      return;
    }

    try {
      setFormLoading(true);
      setLocalError('');
      setSuccess('');

      const isSubcategory = formData.categoryType === CATEGORY_TYPES.SUB;
      const normalizedManualSlug = formData.slug?.trim();
      const slug = normalizedManualSlug
        ? generateSlug(normalizedManualSlug)
        : generateUniqueSlug(formData.name);

      if (!slug) {
        setFormErrors(prev => ({ ...prev, slug: t('categories.errorSlug') }));
        setFormLoading(false);
        return;
      }

      const payload = {
        name: formData.name.trim(),
        slug,
        description: formData.description?.trim() || '',
        parentId: isSubcategory && formData.parentId ? Number(formData.parentId) : null,
        displayOrder: Number.isFinite(Number(formData.displayOrder)) ? Number(formData.displayOrder) : 0,
        active: formData.active,
        imageUrl: formData.imageUrl || null,
      };

      const buildRequestPayload = (slugValue = slug) => {
        const categoryPayload = { ...payload, slug: slugValue };

        if (!imageFile) {
          return categoryPayload;
        }

        const formPayload = new FormData();
        const jsonBlob = new Blob([JSON.stringify(categoryPayload)], { type: 'application/json' });
        formPayload.append('category', jsonBlob, 'category.json');
        formPayload.append('file', imageFile);
        return formPayload;
      };

      const requestPayload = buildRequestPayload();

      // Vérification du slug unique (côté client)
      if (isSlugDuplicate(slug)) {
        setFormErrors(prev => ({
          ...prev,
          slug: t('categories.errorSlugDuplicate')
        }));
        setFormLoading(false);
        return;
      }

      // Vérification du nom unique (côté client)
      const isNameDuplicate = categories.some(c => 
        c.name.toLowerCase() === formData.name.toLowerCase() && 
        (!editingCategory || c.backendId !== editingCategory.backendId)
      );
      
      if (isNameDuplicate) {
        setFormErrors(prev => ({
          ...prev,
          name: t('categories.errorNameDuplicate')
        }));
        setFormLoading(false);
        return;
      }

      // Envoi
      if (editingCategory) {
        await adminService.updateCategory(editingCategory.backendId, requestPayload);
        setSuccess(t('categories.successUpdated'));
      } else {
        const baseSlug = slug;
        let attemptSlug = baseSlug;
        let attempt = 0;
        while (true) {
          try {
            const categoryPayload = buildRequestPayload(attemptSlug);
            await adminService.createCategory(categoryPayload);
            break;
          } catch (errCreate) {
            const status = errCreate.response?.status;
            const errorMessage = errCreate.response?.data?.message || '';
            const isSlugConflict = status === 409 && (/slug/i.test(errorMessage) || errorMessage.includes("slug"));
            const isNameConflict = status === 409 && (/nom/i.test(errorMessage) || errorMessage.includes("nom") || errorMessage.includes("name"));

            if (isNameConflict) {
              setFormErrors(prev => ({ ...prev, name: errorMessage }));
              throw errCreate;
            }

            if (!isSlugConflict || attempt >= 5) {
              if (status === 409) {
                setFormErrors(prev => ({ ...prev, slug: errorMessage }));
              }
              throw errCreate;
            }

            attempt += 1;
            attemptSlug = `${baseSlug}-${attempt}`;
          }
        }

        setSuccess(t('categories.successCreated'));
      }

      await loadCategories();
      
      // Fermeture après un délai pour voir le message de succès
      setTimeout(() => {
        closeModal();
      }, 1500);
      
    } catch (err) {
      console.error('Erreur sauvegarde catégorie:', err);
      const backendMessage = err.response?.data?.message || err.message || t('categories.errorSave');

      if (err.response?.status === 409) {
        // Handle duplicate category errors with more robust pattern matching
        if (/slug/i.test(backendMessage) || backendMessage.includes("slug")) {
          setFormErrors(prev => ({ ...prev, slug: backendMessage }));
        } else if (/nom/i.test(backendMessage) || backendMessage.includes("nom") || backendMessage.includes("name")) {
          setFormErrors(prev => ({ ...prev, name: backendMessage }));
        } else {
          setLocalError(backendMessage);
        }
      } else {
        setLocalError(backendMessage);
      }
    } finally {
      setFormLoading(false);
    }
  }, [formData, editingCategory, validateForm, formErrors, categories, loadCategories, closeModal, generateSlug, generateUniqueSlug, isSlugDuplicate]);

  // Fonction de compression d'image
  const compressImage = (file, maxWidth = 800, quality = 0.7) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new window.Image();

        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Redimensionner si nécessaire
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Comprimer l'image
          canvas.toBlob(
            (blob) => {
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            },
            'image/jpeg',
            quality
          );
        };
      };
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setCompressing(true);
      try {
        const compressedFile = await compressImage(file, 800, 0.7);
        
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
          setImageFile(compressedFile);
          setFormData(prev => ({ ...prev, imageUrl: '' }));
        };
        reader.readAsDataURL(compressedFile);
      } catch (error) {
        console.error('Erreur lors de la compression de l\'image:', error);
        // Fallback: utiliser le fichier original si la compression échoue
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
          setImageFile(file);
          setFormData(prev => ({ ...prev, imageUrl: '' }));
        };
        reader.readAsDataURL(file);
      } finally {
        setCompressing(false);
      }
    }
  };

  // Drag and drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files || []);
    const imageFiles = files.filter(file => file.type?.startsWith('image/'));
    
    if (imageFiles.length > 0) {
      const event = { target: { files: [imageFiles[0]] } };
      handleImageChange(event);
    }
  };

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    setImagePreview(null);
    setImageFile(null);
    setFormData(prev => ({ ...prev, imageUrl: '' }));
  };

  const handleCategoryTypeChange = useCallback((type) => {
    setFormData(prev => ({
      ...prev,
      categoryType: type,
      parentId: type === CATEGORY_TYPES.SUB ? prev.parentId : '',
    }));
    setTouchedFields(prev => ({ ...prev, parentId: true }));
  }, []);

  // ===== ACTIONS =====
  const handleDelete = useCallback((category) => {
    setPendingCategory(category);
    setConfirmOpen(true);
  }, []);

  const confirmDeleteCategory = useCallback(async () => {
    if (!pendingCategory) return;

    try {
      setConfirmLoading(true);
      setLocalError('');
      await adminService.deleteCategory(pendingCategory.backendId);
      await loadCategories();
      setSuccess(t('categories.successDeleted'));

      setTimeout(() => setSuccess(''), 3000);

      if (drawerCategory?.backendId === pendingCategory.backendId) {
        closeDrawer();
      }
    } catch (err) {
      console.error('Erreur suppression catégorie:', err);
      setLocalError(t('categories.errorDelete'));
    } finally {
      setConfirmLoading(false);
      setConfirmOpen(false);
      setPendingCategory(null);
    }
  }, [pendingCategory, loadCategories, drawerCategory, closeDrawer]);

  const toggleStatus = useCallback(async (category, shouldActivate) => {
    // Optimistic update
    setCategories((prev) =>
      prev.map((item) =>
        item.backendId === category.backendId
          ? { ...item, active: shouldActivate, status: shouldActivate ? 'Actif' : 'Inactif' }
          : item
      )
    );

    const onSuccess = (categoryId, isActive) => {
      setCategories((prev) =>
        prev.map((item) =>
          item.backendId === categoryId
            ? { ...item, active: isActive, status: isActive ? 'Actif' : 'Inactif' }
            : item
        )
      );
    };

    const result = await toggleCategoryStatus(category, shouldActivate, onSuccess);
    
    if (!result.success) {
      // Revert on error
      setCategories((prev) =>
        prev.map((item) =>
          item.backendId === category.backendId
            ? { ...item, active: category.active, status: category.status }
            : item
        )
      );
    } else {
      await loadCategories();
    }
  }, [toggleCategoryStatus, loadCategories]);

  const handleExport = useCallback((format) => {
    const data = categories.map((category) => ({
      name: category.name,
      slug: category.slug,
      parent: category.parentName,
      status: category.status,
      createdAt: category.createdAt,
    }));

    const headers = [
      { key: 'name', label: t('categories.name') },
      { key: 'slug', label: t('categories.slug') },
      { key: 'parent', label: t('categories.parent') },
      { key: 'status', label: t('categories.status') },
      { key: 'createdAt', label: t('categories.createdAt') },
    ];

    if (format === 'csv') {
      downloadCsv('categories.csv', data, headers);
    } else if (format === 'excel') {
      downloadExcel('categories.xls', data, headers, 'Catégories');
    } else if (format === 'json') {
      downloadJson('categories.json', data);
    } else if (format === 'pdf') {
      // PDF export would require additional library like jsPDF
      console.log('PDF export not yet implemented');
    }
  }, [categories]);

  // ===== COMPOSANTS RÉUTILISABLES =====
  const FormField = ({ label, name, type = 'text', required, placeholder, help, children }) => {
    const isTouched = touchedFields[name];
    const error = formErrors[name];
    const hasError = isTouched && error;
    
    return (
      <div className={`form-field ${hasError ? 'has-error' : ''}`}>
        <label htmlFor={name}>
          {label}
          {required && <span className="required-star">*</span>}
        </label>
        {children || (
          <input
            id={name}
            name={name}
            type={type}
            value={formData[name] || ''}
            onChange={(e) => handleFieldChange(name, e.target.value)}
            onBlur={() => handleBlur(name)}
            placeholder={placeholder}
            className={hasError ? 'error' : ''}
            disabled={formLoading}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${name}-error` : undefined}
          />
        )}
        {help && <div className="field-help">{help}</div>}
        {hasError && (
          <div className="field-error" id={`${name}-error`}>
            <AlertCircle size={14} />
            {error}
          </div>
        )}
      </div>
    );
  };

  // ===== RENDU =====
  return (
    <div className="categories-page">
      {/* Header */}
      <AdminHeader
        title={t('categories.title')}
        description={t('categories.description')}
        icon={Tag}
        actions={[
          {
            label: t('categories.refresh'),
            icon: <RefreshCw size={16} />,
            onClick: refreshCategories,
            className: 'btn-export',
          },
          <AdminExportDropdown
            key="export"
            onExport={handleExport}
            formats={['csv', 'excel', 'json', 'pdf']}
          />,
          {
            label: t('categories.addCategory'),
            icon: <PlusCircle size={16} />,
            onClick: () => openModal(),
            className: 'btn-primary',
          }
        ]}
      />

      {/* Notes Section */}
      <AdminNotes
        warning={t('categories.notesWarning')}
        variant="warning"
      />

      {/* Notifications */}
      {localError && (
        <div className="notification notification-error">
          <AlertCircle size={18} />
          <span>{localError}</span>
          <button className="notification-close" onClick={() => setLocalError('')}>
            <X size={16} />
          </button>
        </div>
      )}
      
      {success && (
        <div className="notification notification-success">
          <CheckCircle size={18} />
          <span>{success}</span>
          <button className="notification-close" onClick={() => setSuccess('')}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <AdminToolbar
        searchPlaceholder={t('categories.searchPlaceholder')}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterButton={
          <AdminFilterButton
            activeFilterCount={filterStatus !== 'all' ? 1 : 0}
            onClick={() => setShowFilterPanel(true)}
            isActive={filterStatus !== 'all'}
          />
        }
        sortOptions={[
          { value: 'name', label: t('categories.sortNameAsc') },
          { value: 'name_desc', label: t('categories.sortNameDesc') },
          { value: 'products', label: t('categories.sortProductsAsc') },
          { value: 'products_desc', label: t('categories.sortProductsDesc') },
          { value: 'status', label: t('categories.sortStatus') },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        rightContent={
          <div className="pagination-info">
            <span>{filteredRootCategories.length} {filteredRootCategories.length > 1 ? t('categories.categoryCount_plural') : t('categories.categoryCount')}</span>
          </div>
        }
      />

      <AdminFilterPanel
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        onApply={(values) => {
          if (values.status) setFilterStatus(values.status);
        }}
        onReset={() => {
          setFilterStatus('all');
        }}
        filters={[
          {
            key: 'status',
            label: t('categories.status'),
            type: 'select',
            options: [
              { value: 'all', label: t('categories.allStatuses') },
              { value: 'active', label: t('categories.active') },
              { value: 'inactive', label: t('categories.inactive') }
            ],
            placeholder: t('categories.allStatuses')
          }
        ]}
        title={t('categories.filterCategories')}
      />

      {/* Table */}
      <div className="categories-table-card">
        {loading ? (
          <AdminLoading message={t('categories.loading')} />
        ) : (
          <>
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th className="col-image">{t('categories.image')}</th>
                    <th>{t('categories.name')}</th>
                    <th>{t('categories.slug')}</th>
                    <th>{t('categories.parent')}</th>
                    <th>{t('categories.subcategories')}</th>
                    <th>{t('categories.order')}</th>
                    <th>{t('categories.products')}</th>
                    <th>{t('categories.status')}</th>
                    <th>{t('categories.createdAt')}</th>
                    <th>{t('categories.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rootPagination.items.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="text-center" style={{ padding: '0' }}>
                        <AdminEmptyState 
                          icon="tag"
                          title={t('categories.noCategories')}
                          message={t('categories.noCategoriesMessage')}
                        />
                      </td>
                    </tr>
                  ) : (
                    rootPagination.items.map((category) => (
                      <tr key={category.backendId}>
                        <td className="col-image">
                          <div className="category-avatar">
                            {category.imageUrl ? (
                              <img
                                src={category.imageUrl}
                                alt={category.name}
                                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/placeholder.png'; }}
                              />
                            ) : (
                              <Tag size={16} />
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="entity-name">{category.name}</div>
                          <div className="entity-subtitle">{category.description || 'Aucune description'}</div>
                        </td>
                        <td>
                          <TruncatedTableCell value={category.slug} className="slug-code" />
                        </td>
                        <td>
                          <TruncatedTableCell value={category.parentName || 'Principal'} />
                        </td>
                        <td>
                          {category.subCategories && category.subCategories.length > 0 ? (
                            <button
                              type="button"
                              className="subcategories-count-btn"
                              onClick={() => openSubcategoryDrawer(category)}
                              aria-label={`Voir les sous-catégories de ${category.name}`}
                            >
                              <Layers size={14} />
                              <span style={{ marginLeft: 8 }}>{category.subCategories.length} sous-catégorie(s)</span>
                            </button>
                          ) : (
                            <span className="no-subcategories">Aucune</span>
                          )}
                        </td>
                        <td>{category.displayOrder}</td>
                        <td>{category.productCount}</td>
                        <td>
                          <div className="admin-status-cell">
                            <AdminStatusSwitch
                              checked={category.active}
                              onChange={(checked) => toggleStatus(category, checked)}
                              loading={isStatusLoading(category.backendId)}
                              size="sm"
                              ariaLabel={`Activer ou désactiver ${category.name}`}
                            />
                          </div>
                        </td>
                        <td>{category.createdAt}</td>
                        <td className="table-actions">
                          <button 
                            className="action-btn" 
                            onClick={() => openSubcategoryDrawer(category)} 
                            title="Gérer les sous-catégories"
                          >
                            <Layers size={16} />
                          </button>
                          <AdminActionButtons
                            showView={false}
                            onEdit={() => openModal(category)}
                            onDelete={() => handleDelete(category)}
                            showToggleActive={true}
                            onToggleActive={() => toggleStatus(category, !category.active)}
                            isActive={category.active}
                            size="sm"
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* ===== PAGINATION ===== */}
            {!loading && (
              <div className="custom-pagination">
                <div className="page-size-selector">
                  <label htmlFor="page-size">{t('categories.showing')}</label>
                  <select
                    id="page-size"
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                  <span>{pageSize} {t('categories.perPage')}</span>
                </div>
                {rootPagination.totalPages > 1 && (
                  <AdminPagination
                    currentPage={rootPagination.currentPage}
                    totalPages={rootPagination.totalPages}
                    pageSize={pageSize}
                    totalItems={rootPagination.totalItems}
                    onPageChange={(page) => setCurrentPage(page)}
                    showInfo
                  />
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* ===== DRAWER SOUS-CATÉGORIES ===== */}
      {drawerCategory && (
        <>
          <div className="drawer-backdrop" onClick={closeDrawer} />
          <aside className="subcategory-drawer" role="dialog" aria-label="Sous-catégories">
            <div className="drawer-header">
              <div className="drawer-category-summary">
                <div>
                  <h3>Sous-catégories de <span className="highlight">{drawerCategory.name}</span></h3>
                  <p>{drawerCategory.description || 'Aucune description fournie.'}</p>
                </div>
              </div>
              <button className="icon-btn" onClick={closeDrawer} aria-label="Fermer le panneau">
                <X size={16} />
              </button>
            </div>
            
            <div className="drawer-actions">
              <button className="btn-primary btn-subcategory-add" onClick={() => openAddSubcategory(drawerCategory)}>
                <PlusCircle size={16} />
                Ajouter une sous-catégorie
              </button>
              <span className="drawer-summary">
                {subcategoriesForDrawer.length === 0 
                  ? 'Cette catégorie ne contient pas encore de sous-catégories.' 
                  : `${subcategoriesForDrawer.length} sous-catégorie(s) trouvée(s)`
                }
              </span>
            </div>
            
            {subcategoriesForDrawer.length === 0 ? (
              <AdminEmptyState 
                icon="tag"
                title="Aucune sous-catégorie"
                message="Ajoutez des sous-catégories pour enrichir ce menu"
              />
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                      <tr>
                        <th className="col-image">Image</th>
                        <th>Nom</th>
                        <th>Slug</th>
                        <th>Produits</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subcategoriesForDrawer.map((subcategory) => (
                        <tr key={subcategory.backendId}>
                          <td className="col-image">
                            <div className="category-avatar">
                              {subcategory.imageUrl ? (
                                <img
                                  src={subcategory.imageUrl}
                                  alt={subcategory.name}
                                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/placeholder.png'; }}
                                />
                              ) : (
                                <Tag size={16} />
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="entity-name">{subcategory.name}</div>
                            <div className="entity-subtitle">{subcategory.description || 'Aucune description'}</div>
                          </td>
                          <td><code className="slug-code">{subcategory.slug}</code></td>
                          <td>{subcategory.productCount || 0}</td>
                          <td>
                            <div className="admin-status-cell">
                              <AdminStatusSwitch
                                checked={subcategory.active}
                                onChange={(checked) => toggleStatus(subcategory, checked)}
                                loading={isStatusLoading(subcategory.backendId)}
                                size="sm"
                                ariaLabel={`Activer ou désactiver ${subcategory.name}`}
                              />
                            </div>
                          </td>
                          <td className="table-actions">
                            <AdminActionButtons
                              showView={false}
                              onEdit={() => {
                                closeDrawer();
                                setTimeout(() => openModal(subcategory), 300);
                              }}
                              onDelete={() => handleDelete(subcategory)}
                              showToggleActive={true}
                              onToggleActive={() => toggleStatus(subcategory, !subcategory.active)}
                              isActive={subcategory.active}
                              size="sm"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                </table>
              </div>
            )}
          </aside>
        </>
      )}

      {/* ===== MODALE FORMULAIRE ===== */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{editingCategory ? 'Modifier la catégorie' : 'Ajouter une catégorie'}</h3>
                <p className="modal-subtitle">
                  {editingCategory 
                    ? `Modifiez les informations de "${editingCategory.name}"` 
                    : 'Créez une nouvelle catégorie ou sous-catégorie'}
                </p>
              </div>
              <button className="icon-btn" onClick={closeModal} aria-label="Fermer">
                <X size={16} />
              </button>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="admin-form" noValidate>
              {/* Wizard Stepper */}
              <div className="wizard-stepper-block">
                <div className="wizard-topbar">
                  <div>
                    <p className="wizard-badge">Administration • Catégories</p>
                    <h3 className="wizard-title">{editingCategory ? 'Modifier une catégorie' : 'Créer une catégorie'} en {steps.length} étapes</h3>
                  </div>
                  <div className="wizard-progress-meta">Étape {currentStep} sur {steps.length}</div>
                </div>

                <div className="wizard-progress-bar" aria-hidden="true">
                  <div className="wizard-progress-fill" style={{ width: `${Math.round((currentStep / steps.length) * 100)}%` }} />
                </div>

                <div className="wizard-stepper-row" role="list" aria-label="Étapes du formulaire">
                  {steps.map((step) => {
                    const isActive = currentStep === step.number;
                    const isComplete = currentStep > step.number;
                    return (
                      <button
                        key={step.number}
                        type="button"
                        className={`wizard-step ${isActive ? 'active' : ''} ${isComplete ? 'complete' : ''}`.trim()}
                        onClick={() => {
                          if (step.number < currentStep || validateStep(currentStep)) {
                            setCurrentStep(step.number);
                          }
                        }}
                      >
                        <span className="wizard-step-number">
                          {isComplete ? <CheckCircle2 size={14} /> : step.number}
                        </span>
                        <span>{step.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="wizard-content">
                <div className="wizard-step-layout">
                  {/* Section: Informations principales */}
                  {currentStep === 1 && (
                    <div className="form-section-container">
                      <div className="section-header">
                        <h3>
                          <Tag size={18} className="section-icon" />
                          <span className="section-title">Informations principales</span>
                        </h3>
                      </div>
                
                {/* Nom, Slug et Ordre sur une ligne horizontale */}
                <div className="form-row-horizontal">
                  {/* Nom */}
                  <div className="form-field">
                    <label htmlFor="name">
                      <span className="label-text">Nom de la catégorie</span>
                      <span className="required-star">*</span>
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      onBlur={() => handleBlur('name')}
                      placeholder="Ex: Électronique, Vêtements, etc."
                      className={formErrors.name && touchedFields.name ? 'error' : ''}
                      disabled={formLoading}
                      aria-invalid={!!(formErrors.name && touchedFields.name)}
                      aria-describedby={formErrors.name && touchedFields.name ? 'name-error' : undefined}
                    />
                    {touchedFields.name && formErrors.name && (
                      <div className="field-error" id="name-error">
                        <AlertCircle size={14} />
                        {formErrors.name}
                      </div>
                    )}
                  </div>

                  {/* Slug */}
                  <div className="form-field">
                    <label htmlFor="slug">
                      <span className="label-text">Slug</span>
                    </label>
                    <div className="input-with-button">
                      <input
                        id="slug"
                        name="slug"
                        type="text"
                        value={formData.slug}
                        onChange={(e) => handleFieldChange('slug', e.target.value)}
                        onBlur={() => handleBlur('slug')}
                        placeholder="electronique"
                        className={formErrors.slug && touchedFields.slug ? 'error' : ''}
                        disabled={formLoading}
                        aria-invalid={!!(formErrors.slug && touchedFields.slug)}
                      />
                      <button
                        type="button"
                        className="btn-generate-slug"
                        onClick={() => {
                          const generated = generateSlug(formData.name);
                          handleFieldChange('slug', generated);
                        }}
                        title="Générer automatiquement à partir du nom"
                      >
                        <FileText size={14} />
                      </button>
                    </div>
                    {touchedFields.slug && formErrors.slug && (
                      <div className="field-error" id="slug-error">
                        <AlertCircle size={14} />
                        {formErrors.slug}
                      </div>
                    )}
                  </div>
                </div>

                {/* Type de catégorie */}
                <div className="form-field">
                  <label>Type de catégorie</label>
                  <div className="type-toggle">
                    <button
                      type="button"
                      className={`type-option ${formData.categoryType === CATEGORY_TYPES.MAIN ? 'active' : ''}`}
                      onClick={() => handleCategoryTypeChange(CATEGORY_TYPES.MAIN)}
                      disabled={formLoading}
                    >
                      <Tag size={14} />
                      Principale
                    </button>
                    <button
                      type="button"
                      className={`type-option ${formData.categoryType === CATEGORY_TYPES.SUB ? 'active' : ''}`}
                      onClick={() => handleCategoryTypeChange(CATEGORY_TYPES.SUB)}
                      disabled={formLoading}
                    >
                      <Layers size={14} />
                      Sous-catégorie
                    </button>
                  </div>
                </div>

                {/* Ordre d'affichage et Catégorie parente sur une ligne horizontale */}
                <div className="form-row-horizontal">
                  {/* Ordre */}
                  <div className="form-field half-width">
                    <label htmlFor="displayOrder">
                      <span className="label-text">Ordre d'affichage</span>
                    </label>
                    <input
                      id="displayOrder"
                      name="displayOrder"
                      type="number"
                      min="0"
                      value={formData.displayOrder}
                      onChange={(e) => handleFieldChange('displayOrder', Number(e.target.value))}
                      disabled={formLoading}
                    />
                    <div className="field-help">Les nombres plus petits apparaissent en premier</div>
                  </div>

                  {/* Catégorie parente (pour sous-catégorie) */}
                  {formData.categoryType === CATEGORY_TYPES.SUB && (
                    <div className="form-field half-width">
                      <label htmlFor="parentId">
                        <span className="label-text">Catégorie parente</span>
                        <span className="required-star">*</span>
                      </label>
                      <select
                        id="parentId"
                        name="parentId"
                        value={formData.parentId}
                        onChange={(e) => handleFieldChange('parentId', e.target.value)}
                        onBlur={() => handleBlur('parentId')}
                        className={formErrors.parentId && touchedFields.parentId ? 'error' : ''}
                        disabled={formLoading}
                      >
                        <option value="">Sélectionner une catégorie parente</option>
                        {parentCategoryOptions.map((category) => (
                          <option key={category.backendId} value={category.backendId}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                      {touchedFields.parentId && formErrors.parentId && (
                        <div className="field-error" id="parentId-error">
                          <AlertCircle size={14} />
                          {formErrors.parentId}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                </div>
                  )}

                  {/* Section: Image de la catégorie */}
                  {currentStep === 2 && (
                    <div className="form-section-container">
                      <div className="section-header">
                        <h3>
                          <Image size={18} className="section-icon" />
                          <span className="section-title">Image de la catégorie</span>
                        </h3>
                      </div>
                
                <div className="form-group image-upload">
                  <label>Image de la catégorie</label>
                  
                  <div className="main-image-container">
                    <div
                      className={`image-drop-zone main-drop-zone ${dragActive ? 'drag-over' : ''}`}
                      onClick={() => document.getElementById('category-image-input').click()}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                    >
                      {imagePreview ? (
                        <>
                          <img src={imagePreview} alt="Image de la catégorie" className="image-preview" />
                          <button
                            type="button"
                            className="image-thumb-remove"
                            onClick={handleRemoveImage}
                            title="Supprimer l'image"
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      ) : (
                        <div className="image-placeholder">
                          <Image size={48} className="text-gray-400" />
                          <span className="placeholder-hint">Glissez ou cliquez</span>
                        </div>
                      )}
                      {compressing && (
                        <div className="compression-overlay">
                          <span>Compression en cours...</span>
                        </div>
                      )}
                      <input
                        id="category-image-input"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        style={{ display: 'none' }}
                      />
                    </div>
                    <span className="image-label">Image de la catégorie</span>
                  </div>

                  <div className="images-hints">
                    <span className="hint-text">Formats acceptés: JPG, PNG, GIF. Taille maximale recommandée: 5MB.</span>
                    <span className="hint-text hint-text-warning">L'image sera compressée automatiquement pour optimiser le chargement.</span>
                  </div>
                </div>
                </div>
                  )}

                  {/* Section: Détails supplémentaires */}
                  {currentStep === 3 && (
                    <div className="form-section-container">
                      <div className="section-header">
                        <h3>
                          <Info size={18} className="section-icon" />
                          <span className="section-title">Détails supplémentaires</span>
                        </h3>
                      </div>
                
                <div className="form-grid">
                  {/* Description */}
                  <div className="form-field full-width">
                    <label htmlFor="description">
                      <Info size={16} className="label-icon" />
                      <span className="label-text">Description</span>
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={(e) => handleFieldChange('description', e.target.value)}
                      rows={4}
                      placeholder="Décrivez la catégorie pour les administrateurs et les clients..."
                      disabled={formLoading}
                      className={formErrors.description && touchedFields.description ? 'error' : ''}
                    />
                  </div>

                  {/* Actif */}
                  <div className="form-field full-width">
                    <label className="form-label">Statut de la catégorie</label>
                    <div className="wizard-checkbox-row">
                      <Switch
                        checked={formData.active}
                        onChange={(value) => handleFieldChange('active', value)}
                        disabled={formLoading}
                        ariaLabel="Activer ou désactiver la catégorie"
                        size="sm"
                      />
                    </div>
                    <div className="field-help">
                      Les catégories inactives ne sont pas visibles dans le catalogue
                    </div>
                  </div>
                </div>
                </div>
                  )}
                </div>
              </div>

              {/* Boutons de navigation */}
              <div className="wizard-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setCurrentStep(prev => Math.max(prev - 1, 1))}
                  disabled={currentStep === 1 || formLoading}
                >
                  <ChevronLeft size={16} />
                  Précédent
                </button>
                
                {currentStep < steps.length ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      if (validateStep(currentStep)) {
                        setCurrentStep(prev => Math.min(prev + 1, steps.length));
                      }
                    }}
                    disabled={formLoading}
                  >
                    Suivant
                    <ChevronRight size={16} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={formLoading}
                  >
                    {formLoading ? (
                      <>
                        <span className="spinner-small" />
                        Enregistrement...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        {editingCategory ? 'Mettre à jour' : 'Créer la catégorie'}
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== DIALOGUE DE CONFIRMATION SUPPRESSION ===== */}
      <AdminConfirmDialog
        isOpen={confirmOpen}
        title="Supprimer la catégorie"
        message={`Êtes-vous sûr de vouloir supprimer la catégorie "${pendingCategory?.name || 'cette catégorie'}" ?`}
        confirmText="Supprimer"
        cancelText="Annuler"
        onConfirm={confirmDeleteCategory}
        onCancel={() => {
          setConfirmOpen(false);
          setPendingCategory(null);
        }}
        loading={confirmLoading}
        variant="danger"
      />

    </div>
  );
}