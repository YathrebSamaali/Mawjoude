// src/admin/components/products/ProductForm.jsx
import React, { useEffect, useState } from 'react';
import { X, Save, Image, Tag, DollarSign, Package, AlertCircle, Trash2, Percent, Calendar, ArrowLeft, ChevronRight, CheckCircle2, Plus } from 'lucide-react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import './ProductForm.css';
import { BADGE_OPTIONS, DEFAULT_BADGE_COLORS } from '../../../shared/config/badgeConfig';

export default function ProductForm({ 
  initialData = null,
  categories = [],
  onSubmit,
  onCancel,
  loading = false,
  error = ''
}) {
  const findInitialCategoryRelationship = (categoryId) => {
    if (!categoryId || !categories.length) {
      return { mainCategoryId: '', subcategoryId: '', categoryId: '' };
    }

    const findParent = (nodes, childId) => {
      for (const node of nodes || []) {
        if (node.subCategories?.some((sub) => String(sub.id) === String(childId))) {
          return node;
        }
        const found = findParent(node.subCategories, childId);
        if (found) return found;
      }
      return null;
    };

    const parent = findParent(categories, categoryId);
    if (parent) {
      return { mainCategoryId: parent.id, subcategoryId: categoryId, categoryId };
    }

    return { mainCategoryId: categoryId, subcategoryId: '', categoryId };
  };

  const initialCategoryState = findInitialCategoryRelationship(initialData?.categoryId);

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    brand: initialData?.brand || '',
    description: initialData?.description || '',
    detailedDescription: initialData?.detailedDescription || '',
    price: initialData?.price || '',
    promotionPrice: initialData?.promotionPrice || '',
    stock: initialData?.stock || '',
    mainCategoryId: initialCategoryState.mainCategoryId || '',
    subcategoryId: initialCategoryState.subcategoryId || '',
    categoryId: initialCategoryState.categoryId || '',
    status: initialData?.status || 'Actif',
    image: initialData?.image || '',
    imageFile: null,
    imageFiles: [],
    primaryImageIndex: 0,
    sku: initialData?.sku || '',
    tags: initialData?.tags?.join(', ') || '',
    badge: initialData?.badge || '',
    discountPercentage: initialData?.discountPercentage || '',
    promotionStartDate: initialData?.promotionStartDate || '',
    promotionEndDate: initialData?.promotionEndDate || '',
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [imagePreview, setImagePreview] = useState(initialData?.image || null);
  const [imagePreviews, setImagePreviews] = useState(initialData?.image ? [initialData.image] : []);
  const [compressing, setCompressing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const statuses = ['Actif', 'Inactif'];
  const steps = [
    { number: 1, title: 'Informations générales' },
    { number: 2, title: 'Images' },
    { number: 3, title: 'Tarification et Classification' },
  ];

  // Auto-generate slug from name
  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };

      // Auto-generate slug from name for new products
      if (name === 'name' && value && !initialData) {
        newData.slug = generateSlug(value);
      }

      // Auto-calculate promotion price when discount percentage changes
      if (name === 'discountPercentage' && value && prev.price) {
        const discountPercent = parseFloat(value);
        const originalPrice = parseFloat(prev.price);
        if (!isNaN(discountPercent) && !isNaN(originalPrice) && discountPercent > 0) {
          const promotionPrice = originalPrice * (1 - discountPercent / 100);
          newData.promotionPrice = promotionPrice.toFixed(2);
          // Update badge to show discount percentage when Promotion is selected
          if (prev.badge === 'Promotion') {
            newData.badge = `-${discountPercent}%`;
          }
        } else {
          newData.promotionPrice = '';
        }
      }

      // Auto-calculate discount percentage when promotion price changes
      if (name === 'promotionPrice' && value && prev.price) {
        const promoPrice = parseFloat(value);
        const originalPrice = parseFloat(prev.price);
        if (!isNaN(promoPrice) && !isNaN(originalPrice) && promoPrice < originalPrice) {
          const discountPercent = ((originalPrice - promoPrice) / originalPrice * 100).toFixed(0);
          newData.discountPercentage = discountPercent;
          // Update badge to show discount percentage when Promotion is selected
          if (prev.badge === 'Promotion') {
            newData.badge = `-${discountPercent}%`;
          }
        } else {
          newData.discountPercentage = '';
        }
      }

      // Update badge text when "Promotion" is selected
      if (name === 'badge' && value === 'Promotion') {
        if (prev.discountPercentage) {
          newData.badge = `-${prev.discountPercentage}%`;
        } else {
          newData.badge = value;
        }
      } else if (name === 'badge' && value !== 'Promotion') {
        newData.badge = value;
        // Clear discount percentage when non-promotion badge is selected
        if (value !== '' && value !== 'Promotion') {
          newData.discountPercentage = '';
        }
      }

      return newData;
    });
    
    // Real-time validation for touched fields
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const handleDetailedDescriptionChange = (event, editor) => {
    const data = editor.getData();
    setFormData(prev => ({ ...prev, detailedDescription: data }));
  };

  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'name':
        if (!value.trim()) error = 'Le nom est requis';
        break;
      case 'brand': {
        const trimmedBrand = value.trim();
        if (!trimmedBrand) error = 'La marque est requise';
        else if (!/[a-zA-Z0-9]/.test(trimmedBrand)) error = 'La marque doit contenir au moins un caractère alphanumérique';
        break;
      }
      case 'sku':
        if (initialData && !value.trim()) error = 'La référence SKU est requise';
        break;
      case 'price':
        if (!value) error = 'Le prix est requis';
        else if (isNaN(value) || parseFloat(value) <= 0) error = 'Le prix doit être un nombre positif';
        break;
      case 'stock':
        if (value !== '' && (isNaN(value) || parseInt(value) < 0)) error = 'Le stock doit être un nombre positif';
        break;
      case 'mainCategoryId':
        if (!value) error = 'La catégorie principale est requise';
        break;
      case 'subcategoryId': {
        const selectedMain = getMainCategoryById(formData.mainCategoryId);
        if (selectedMain?.subCategories?.length > 0 && !value) error = 'La sous-catégorie est obligatoire';
        break;
      }
      default:
        break;
    }
    
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const getMainCategoryById = (id) => categories.find((category) => String(category.id) === String(id));

  const handleMainCategoryChange = (e) => {
    const mainCategoryId = e.target.value;
    const mainCategory = getMainCategoryById(mainCategoryId);

    setFormData((prev) => ({
      ...prev,
      mainCategoryId,
      subcategoryId: '',
      categoryId: mainCategoryId,
    }));

    if (errors.mainCategoryId) {
      setErrors((prev) => ({ ...prev, mainCategoryId: '' }));
    }
  };

  const handleSubcategoryChange = (e) => {
    const subcategoryId = e.target.value;
    setFormData((prev) => ({
      ...prev,
      subcategoryId,
      categoryId: subcategoryId || prev.mainCategoryId,
    }));
    if (errors.subcategoryId) {
      setErrors((prev) => ({ ...prev, subcategoryId: '' }));
    }
  };

  useEffect(() => {
    if (!formData.mainCategoryId && initialData?.categoryId && categories.length) {
      const relationship = findInitialCategoryRelationship(initialData.categoryId);
      setFormData((prev) => ({
        ...prev,
        mainCategoryId: relationship.mainCategoryId,
        subcategoryId: relationship.subcategoryId,
        categoryId: relationship.categoryId,
      }));
    }
  }, [categories, initialData, formData.mainCategoryId]);

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length) {
      // Limiter à 3 images maximum
      const maxImages = 3;
      const limitedFiles = files.slice(0, maxImages);
      
      if (imagePreviews.length + limitedFiles.length > 3) {
        alert('Maximum 3 images autorisées (1 principale + 2 supplémentaires).');
        return;
      }

      setCompressing(true);
      try {
        const compressedFiles = await Promise.all(
          limitedFiles.map(file => compressImage(file, 800, 0.7))
        );

        const previews = [];
        compressedFiles.forEach((file, idx) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            previews[idx] = reader.result;
            if (previews.filter(Boolean).length === compressedFiles.length) {
              const newPreviews = [...imagePreviews, ...previews].slice(0, 3);
              
              setImagePreview(newPreviews[0]);
              setImagePreviews(newPreviews);
              setFormData(prev => ({
                ...prev,
                imageFiles: newPreviews.length === 1 ? compressedFiles : [...(prev.imageFiles || []), ...compressedFiles].slice(0, 3),
                imageFile: newPreviews.length === 1 ? compressedFiles[0] : prev.imageFile,
                primaryImageIndex: 0
              }));
            }
          };
          reader.readAsDataURL(file);
        });
      } catch (error) {
        console.error('Erreur lors de la compression des images:', error);
        // Fallback: utiliser les fichiers originaux si la compression échoue
        const previews = [];
        limitedFiles.forEach((file, idx) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            previews[idx] = reader.result;
            if (previews.filter(Boolean).length === limitedFiles.length) {
              const newPreviews = [...imagePreviews, ...previews].slice(0, 3);
              
              setImagePreview(newPreviews[0]);
              setImagePreviews(newPreviews);
              setFormData(prev => ({ 
                ...prev, 
                imageFiles: newPreviews.length === 1 ? limitedFiles : [...(prev.imageFiles || []), ...limitedFiles].slice(0, 3),
                imageFile: newPreviews.length === 1 ? limitedFiles[0] : prev.imageFile,
                primaryImageIndex: 0 
              }));
            }
          };
          reader.readAsDataURL(file);
        });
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
      // Limiter à 3 images maximum
      const maxImages = 3;
      const limitedFiles = imageFiles.slice(0, maxImages);
      
      if (imagePreviews.length + limitedFiles.length > 3) {
        alert('Maximum 3 images autorisées (1 principale + 2 supplémentaires).');
        return;
      }
      
      const event = { target: { files: limitedFiles } };
      handleImageChange(event);
    }
  };

  const handleSetPrimaryImage = (index) => {
    setFormData(prev => ({ ...prev, primaryImageIndex: index }));
    if (imagePreviews[index]) {
      setImagePreview(imagePreviews[index]);
    }
  };

  const handleRemoveImage = (index, e) => {
    e.stopPropagation();
    const newImageFiles = formData.imageFiles.filter((_, i) => i !== index);
    const newImagePreviews = imagePreviews.filter((_, i) => i !== index);
    
    setFormData(prev => ({
      ...prev,
      imageFiles: newImageFiles,
      imageFile: newImageFiles[0] || null,
      primaryImageIndex: prev.primaryImageIndex >= index ? Math.max(0, prev.primaryImageIndex - 1) : prev.primaryImageIndex
    }));
    
    setImagePreviews(newImagePreviews);
    setImagePreview(newImagePreviews[0] || null);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Le nom est requis';
    const trimmedBrand = formData.brand.trim();
    if (!trimmedBrand) newErrors.brand = 'La marque est requise';
    else if (!/[a-zA-Z0-9]/.test(trimmedBrand)) {
      newErrors.brand = 'La marque doit contenir au moins un caractère alphanumérique';
    }
    if (initialData && !formData.sku.trim()) newErrors.sku = 'La référence SKU est requise';
    if (!formData.price) newErrors.price = 'Le prix est requis';
    if (isNaN(formData.price) || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Le prix doit être un nombre positif';
    }
    if (!formData.stock && formData.stock !== 0) newErrors.stock = 'Le stock est requis';
    if (isNaN(formData.stock) || parseInt(formData.stock) < 0) {
      newErrors.stock = 'Le stock doit être un nombre positif';
    }
    if (!formData.mainCategoryId) newErrors.mainCategoryId = 'La catégorie principale est requise';
    const selectedMain = getMainCategoryById(formData.mainCategoryId);
    if (selectedMain?.subCategories?.length > 0 && !formData.subcategoryId) {
      newErrors.subcategoryId = 'La sous-catégorie est obligatoire pour cette catégorie';
    }
    // Image validation - at least one image required
    if (!imagePreviews || imagePreviews.length === 0) {
      newErrors.imageFiles = 'Au moins une image est requise';
    }
    if (!formData.categoryId) {
      newErrors.categoryId = 'La catégorie est requise';
    }
    if (formData.imageFiles && formData.imageFiles.length) {
      const invalid = formData.imageFiles.some((f) => !f.type?.startsWith('image/'));
      if (invalid) newErrors.imageFiles = 'Les images doivent être des fichiers image valides';
    }
    if (!initialData && (!imagePreviews || imagePreviews.length === 0)) {
      newErrors.imageFiles = 'L\'image du produit est requise';
    }
    if (imagePreviews.length > 3) {
      newErrors.imageFiles = 'Maximum 3 images autorisées';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep = (stepNumber) => {
    const stepErrors = {};

    if (stepNumber === 1) {
      if (!formData.name.trim()) stepErrors.name = 'Le nom est requis';
      const trimmedBrand = formData.brand.trim();
      if (!trimmedBrand) stepErrors.brand = 'La marque est requise';
      else if (!/[a-zA-Z0-9]/.test(trimmedBrand)) {
        stepErrors.brand = 'La marque doit contenir au moins un caractère alphanumérique';
      }
      if (initialData && !formData.sku.trim()) stepErrors.sku = 'La référence SKU est requise';
    }

    if (stepNumber === 2) {
      if (!initialData && (!imagePreviews || imagePreviews.length === 0)) {
        stepErrors.imageFiles = 'L\'image du produit est requise';
      }
      if (imagePreviews.length > 3) {
        stepErrors.imageFiles = 'Maximum 3 images autorisées';
      }
    }

    if (stepNumber === 3) {
      if (!formData.price) stepErrors.price = 'Le prix est requis';
      if (isNaN(formData.price) || parseFloat(formData.price) <= 0) {
        stepErrors.price = 'Le prix doit être un nombre positif';
      }
      if (!formData.stock && formData.stock !== 0) stepErrors.stock = 'Le stock est requis';
      if (isNaN(formData.stock) || parseInt(formData.stock) < 0) {
        stepErrors.stock = 'Le stock doit être un nombre positif';
      }
      if (!formData.mainCategoryId) stepErrors.mainCategoryId = 'La catégorie principale est requise';
      const selectedMain = getMainCategoryById(formData.mainCategoryId);
      if (selectedMain?.subCategories?.length > 0 && !formData.subcategoryId) {
        stepErrors.subcategoryId = 'La sous-catégorie est obligatoire pour cette catégorie';
      }
      return validate();
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const submitCurrentForm = (nextStatus) => {
    if (validate()) {
      const payloadToSend = {
        ...formData,
        status: nextStatus,
        name: formData.name?.trim(),
        slug: formData.slug?.trim(),
        detailedDescription: formData.detailedDescription,
      };
      setFormData((prev) => ({ ...prev, status: nextStatus }));
      console.debug('ProductForm submitting payload:', payloadToSend);
      onSubmit?.(payloadToSend);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitCurrentForm(formData.status);
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length));
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleStepClick = (stepNumber) => {
    if (stepNumber < currentStep || validateStep(currentStep)) {
      setCurrentStep(stepNumber);
    }
  };

  const progress = Math.round((currentStep / steps.length) * 100);
  const selectedMainCategory = categories.find((category) => String(category.id) === String(formData.mainCategoryId));
  const selectedSubcategory = selectedMainCategory?.subCategories?.find((sub) => String(sub.id) === String(formData.subcategoryId));

  return (
    <form onSubmit={handleSubmit} className="product-form">
      {error && <div className="form-error-banner">{error}</div>}

      <div className="wizard-stepper-block">
        <div className="wizard-topbar">
          <div>
            <p className="wizard-badge">Administration • Nouveau produit</p>
            <h3 className="wizard-title">Créer un produit en {steps.length} étapes</h3>
          </div>
          <div className="wizard-progress-meta">Étape {currentStep} sur {steps.length}</div>
        </div>

        <div className="wizard-progress-bar" aria-hidden="true">
          <div className="wizard-progress-fill" style={{ width: `${progress}%` }} />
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
                onClick={() => handleStepClick(step.number)}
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
          {currentStep === 1 && (
            <div className="form-section-container">
              <div className="section-header">
                <h3>
                  <Tag size={18} className="section-icon" />
                  <span className="section-title">Informations générales</span>
                </h3>
              </div>
              <div className="form-row-horizontal">
                <div className="form-group third-width">
                  <label>Nom du produit <span className="required">*</span></label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Ex: iPhone 15 Pro"
                    className={errors.name ? 'error' : ''}
                    maxLength={100}
                  />
                  <div className="field-footer">
                    {errors.name && <span className="error-text">{errors.name}</span>}
                    <span className="char-counter">{formData.name.length}/100</span>
                  </div>
                </div>

                <div className="form-group third-width">
                  <label>Marque <span className="required">*</span></label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Ex: Samsung"
                    className={errors.brand ? 'error' : ''}
                    maxLength={50}
                  />
                  <div className="field-footer">
                    {errors.brand && <span className="error-text">{errors.brand}</span>}
                    <span className="char-counter">{formData.brand.length}/50</span>
                  </div>
                </div>

                <div className="form-group third-width">
                  <label>
                    Référence SKU
                    {initialData ? <span className="required">*</span> : <span className="optional">(auto-généré)</span>}
                  </label>
                  <input
                    type="text"
                    name="sku"
                    value={formData.sku}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder={initialData ? 'Ex: SKU-001' : 'Auto-généré'}
                    className={errors.sku ? 'error' : ''}
                    disabled={!initialData}
                  />
                  {errors.sku && <span className="error-text">{errors.sku}</span>}
                  {!initialData && <span className="hint-text">Laisser vide pour auto-générer</span>}
                </div>
              </div>



              <div className="form-group full-width">
                <label>Description courte</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Description courte du produit..."
                  rows="3"
                  maxLength={500}
                />
                <div className="field-footer">
                  <span className="char-counter">{formData.description.length}/500</span>
                </div>
              </div>

              <div className="form-group full-width">
                <label>Description détaillée <span className="optional">(Optionnel)</span></label>
                <div className="ckeditor-wrapper">
                  <CKEditor
                    editor={ClassicEditor}
                    data={formData.detailedDescription}
                    onChange={handleDetailedDescriptionChange}
                    config={{
                      toolbar: [
                        'heading', '|',
                        'bold', 'italic', 'underline', 'strikethrough', '|',
                        'bulletedList', 'numberedList', '|',
                        'link', 'imageUpload', 'insertTable', '|',
                        'blockQuote', '|',
                        'undo', 'redo',
                        'fontSize', 'fontFamily', 'fontColor', 'fontBackgroundColor', '|',
                        'alignment'
                      ],
                      heading: {
                        options: [
                          { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
                          { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
                          { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
                          { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' },
                          { model: 'heading4', view: 'h4', title: 'Heading 4', class: 'ck-heading_heading4' },
                          { model: 'heading5', view: 'h5', title: 'Heading 5', class: 'ck-heading_heading5' },
                          { model: 'heading6', view: 'h6', title: 'Heading 6', class: 'ck-heading_heading6' }
                        ]
                      },
                      table: {
                        contentToolbar: [
                          'tableColumn', 'tableRow', 'mergeTableCells',
                          'tableProperties', 'tableBorders'
                        ]
                      },
                      image: {
                        toolbar: [
                          'imageTextAlternative', '|',
                          'imageStyle:alignLeft', 'imageStyle:alignCenter', 'imageStyle:alignRight',
                          '|', 'imageResize', '|', 'imageUpload'
                        ]
                      },
                      language: 'fr',
                      placeholder: 'Description détaillée du produit avec mise en forme riche...'
                    }}
                  />
                </div>
                <div className="field-footer">
                  <span className="hint-text">Utilisez l'éditeur pour ajouter du texte formaté, des images, des tableaux, etc.</span>
                </div>
              </div>


            </div>
          )}

          {currentStep === 2 && (
            <div className="form-section-container">
              <div className="section-header">
                <h3>
                  <Image size={18} className="section-icon" />
                  <span className="section-title">Images du produit</span>
                </h3>
              </div>
              <div className="form-group image-upload">
                <label>Images du produit <span className="required">*</span></label>
                
                <div className="images-grid-layout">
                  {/* Image principale - carré gauche */}
                  <div className="main-image-container">
                    <div
                      className={`image-drop-zone main-drop-zone ${dragActive ? 'drag-over' : ''}`}
                      onClick={() => document.getElementById('image-input').click()}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                    >
                      {imagePreviews[0] ? (
                        <img src={imagePreviews[0]} alt="Image principale" className="image-preview" />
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
                        id="image-input"
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageChange}
                        style={{ display: 'none' }}
                      />
                    </div>
                    <span className="image-label">Image principale *</span>
                  </div>

                  {/* Images supplémentaires - carrés à droite */}
                  <div className="additional-images-container">
                    <div className="additional-image-slot">
                      {imagePreviews[1] ? (
                        <div className="image-thumb main-thumb" onClick={() => handleSetPrimaryImage(1)}>
                          <img src={imagePreviews[1]} alt="Image 2" />
                          <button
                            type="button"
                            className="image-thumb-remove"
                            onClick={(e) => handleRemoveImage(1, e)}
                            title="Supprimer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ) : (
                        <div
                          className="empty-image-slot"
                          onClick={() => document.getElementById('image-input').click()}
                        >
                          <Plus size={24} />
                          <span>Image 2</span>
                        </div>
                      )}
                      <span className="image-label">Image 2</span>
                    </div>

                    <div className="additional-image-slot">
                      {imagePreviews[2] ? (
                        <div className="image-thumb main-thumb" onClick={() => handleSetPrimaryImage(2)}>
                          <img src={imagePreviews[2]} alt="Image 3" />
                          <button
                            type="button"
                            className="image-thumb-remove"
                            onClick={(e) => handleRemoveImage(2, e)}
                            title="Supprimer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ) : (
                        <div
                          className="empty-image-slot"
                          onClick={() => document.getElementById('image-input').click()}
                        >
                          <Plus size={24} />
                          <span>Image 3</span>
                        </div>
                      )}
                      <span className="image-label">Image 3</span>
                    </div>
                  </div>
                </div>

                <div className="images-hints">
                  <span className="hint-text">Jusqu'à 3 images (1 principale + 2 supplémentaires)</span>
                  <span className="hint-text hint-text-warning">Formats acceptés: JPG, PNG, GIF. Taille maximale recommandée: 5MB.</span>
                </div>
                {errors.imageFiles && <span className="error-text">{errors.imageFiles}</span>}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="form-section-container">
              <div className="section-header">
                <h3>
                  <DollarSign size={18} className="section-icon" />
                  <span className="section-title">Tarification et Classification</span>
                </h3>
              </div>
              <div className="form-row-horizontal">
                <div className="form-group third-width">
                  <label>Catégorie principale <span className="required">*</span></label>
                  <select
                    name="mainCategoryId"
                    value={formData.mainCategoryId}
                    onChange={handleMainCategoryChange}
                    onBlur={handleBlur}
                    className={errors.mainCategoryId ? 'error' : ''}
                  >
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map((cat) => (
                      <option key={cat.id || cat.name} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                  {errors.mainCategoryId && <span className="error-text">{errors.mainCategoryId}</span>}
                </div>

                <div className="form-group third-width">
                  <label>
                    Sous-catégorie
                    {getMainCategoryById(formData.mainCategoryId)?.subCategories?.length > 0 && <span className="required">*</span>}
                  </label>
                  <select
                    name="subcategoryId"
                    value={formData.subcategoryId}
                    onChange={handleSubcategoryChange}
                    onBlur={handleBlur}
                    disabled={!formData.mainCategoryId || getMainCategoryById(formData.mainCategoryId)?.subCategories?.length === 0}
                    className={errors.subcategoryId ? 'error' : ''}
                  >
                    <option value="">
                      {formData.mainCategoryId
                        ? getMainCategoryById(formData.mainCategoryId)?.subCategories?.length > 0
                          ? 'Sélectionner une sous-catégorie *'
                          : 'Aucune sous-catégorie disponible'
                        : 'Sélectionnez d\'abord une catégorie'}
                    </option>
                    {getMainCategoryById(formData.mainCategoryId)?.subCategories?.map((sub) => (
                      <option key={sub.id || sub.name} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                  {errors.subcategoryId && <span className="error-text">{errors.subcategoryId}</span>}
                  {formData.mainCategoryId && getMainCategoryById(formData.mainCategoryId)?.subCategories?.length > 0 && !formData.subcategoryId && (
                    <span className="hint-text required-hint">La sous-catégorie est obligatoire</span>
                  )}
                </div>

                <div className="form-group third-width">
                  <label>Quantité en stock <span className="required">*</span></label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="0"
                    min="0"
                    className={errors.stock ? 'error' : ''}
                  />
                  {errors.stock && <span className="error-text">{errors.stock}</span>}
                </div>
              </div>

              <div className="form-row-horizontal">
                <div className="form-group third-width">
                  <label>Prix standard <span className="required">*</span></label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className={errors.price ? 'error' : ''}
                  />
                  {errors.price && <span className="error-text">{errors.price}</span>}
                </div>

                <div className="form-group third-width">
                  <label>Prix promotionnel</label>
                  <input
                    type="number"
                    name="promotionPrice"
                    value={formData.promotionPrice}
                    onChange={handleChange}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                  {formData.price && formData.promotionPrice && (
                    <span className="promo-discount">
                      <Percent size={12} />
                      {((formData.price - formData.promotionPrice) / formData.price * 100).toFixed(0)}% de réduction
                    </span>
                  )}
                </div>

                <div className="form-group third-width">
                  <label>Statut <span className="required">*</span></label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-section-container">
                <div className="section-header">
                  <h3>
                    <Tag size={18} className="section-icon" />
                    <span className="section-title">Mots-clés et Promotions</span>
                  </h3>
                </div>
                <div className="form-row-horizontal">
                  <div className="form-group half-width">
                    <label>Mots-clés de recherche</label>
                    <input
                      type="text"
                      name="tags"
                      value={formData.tags}
                      onChange={handleChange}
                      placeholder="Ex: flagship, mobile, nouvelle collection"
                    />
                    <span className="hint-text">Séparez les mots-clés par des virgules.</span>
                  </div>

                  <div className="form-group half-width">
                    <label>Badge produit</label>
                    <select name="badge" value={formData.badge} onChange={handleChange}>
                      {BADGE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <span className="hint-text">Sélectionnez le badge à afficher sur le produit.</span>
                  </div>
                </div>
              </div>

              {(formData.badge === 'Promotion' || formData.badge?.includes('%')) && (
                <div className="form-section-container promotion-section">
                  <div className="section-header">
                    <h3>
                      <Percent size={18} className="section-icon" />
                      <span className="section-title">Configuration de la promotion</span>
                    </h3>
                  </div>
                  <div className="form-row-horizontal">
                    <div className="form-group third-width">
                      <label>Taux de réduction (%) <span className="required">*</span></label>
                      <input
                        type="number"
                        name="discountPercentage"
                        value={formData.discountPercentage}
                        onChange={handleChange}
                        placeholder="Ex: 20"
                        min="1"
                        max="99"
                        required
                      />
                      <span className="hint-text">Entrez le pourcentage de réduction (ex: 20 pour 20%).</span>
                    </div>

                    <div className="form-group third-width">
                      <label>Date de début</label>
                      <input
                        type="datetime-local"
                        name="promotionStartDate"
                        value={formData.promotionStartDate}
                        onChange={handleChange}
                      />
                      <span className="hint-text">Optionnel: Début de la période promotionnelle</span>
                    </div>

                    <div className="form-group third-width">
                      <label>Date de fin</label>
                      <input
                        type="datetime-local"
                        name="promotionEndDate"
                        value={formData.promotionEndDate}
                        onChange={handleChange}
                      />
                      <span className="hint-text">Optionnel: Fin de la période promotionnelle</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        <input type="hidden" name="categoryId" value={formData.categoryId} />

        <div className="wizard-actions">
          <div className="wizard-navigation">
            <button type="button" className="btn-secondary" onClick={handlePrevious} disabled={currentStep === 1}>
              <ArrowLeft size={16} />
              Retour
            </button>
            {currentStep < steps.length ? (
              <button type="button" className="btn-primary" onClick={handleNext}>
                Suivant
                <ChevronRight size={16} />
              </button>
            ) : (
              <div className="wizard-final-actions">
                <button type="button" className="btn-secondary" onClick={(e) => { e.preventDefault(); submitCurrentForm('Inactif'); }} disabled={loading || compressing}>
                  Enregistrer comme brouillon
                </button>
                <button type="button" className="btn-primary" onClick={(e) => { e.preventDefault(); submitCurrentForm('Actif'); }} disabled={loading || compressing}>
                  <Save size={16} />
                  Publier
                </button>
              </div>
            )}
          </div>

          <button type="button" className="btn-secondary" onClick={onCancel}>
            Annuler
          </button>
        </div>
      </div>
    </form>
  );
}