// src/admin/hooks/useProductImages.js
import { useState, useCallback, useEffect, useRef } from 'react';
import uploadService from '../../../services/uploadService';
import { API_BASE_URL } from '../../../shared/config/api';
import { useAdminError } from '../shared/useAdminError';

export function useProductImages(productId, options = {}) {
  const {
    autoLoad = true,
    validationOptions = {},
  } = options;

  const { handleError, handleSuccess } = useAdminError();

  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [previewUrls, setPreviewUrls] = useState([]);
  const previewUrlsRef = useRef([]);

  // Nettoyer les URLs de prévisualisation
  const cleanupPreviewUrls = useCallback(() => {
    previewUrlsRef.current.forEach(url => {
      uploadService.revokePreviewUrl(url);
    });
    previewUrlsRef.current = [];
    setPreviewUrls([]);
  }, []);

  // Charger les images du produit
  const loadImages = useCallback(async () => {
    if (!productId) return;

    setLoading(true);
    try {
      const productImages = await uploadService.getProductImages(productId);
      setImages(Array.isArray(productImages) ? productImages : []);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [productId, handleError]);

  // Charger les images automatiquement si autoLoad est activé
  useEffect(() => {
    if (autoLoad && productId) {
      loadImages();
    }
  }, [autoLoad, productId, loadImages]);

  // Nettoyer les URLs de prévisualisation au démontage
  useEffect(() => {
    return () => {
      cleanupPreviewUrls();
    };
  }, [cleanupPreviewUrls]);

  // Upload une image
  const uploadImage = useCallback(async (file, isPrimary = false) => {
    if (!productId) {
      handleError(new Error('ID du produit requis pour l\'upload'));
      return null;
    }

    // Validation du fichier
    const validation = uploadService.validateImageFile(file, validationOptions);
    if (!validation.isValid) {
      handleError(new Error(validation.errors.join(', ')));
      return null;
    }

    setUploading(true);
    setUploadProgress(0);

    // Écouter le progrès de l'upload
    const handleProgress = (event) => {
      if (event.detail.file === file) {
        setUploadProgress(event.detail.progress);
      }
    };

    window.addEventListener('upload-progress', handleProgress);

    try {
      const result = await uploadService.uploadProductImage(productId, file, isPrimary);
      handleSuccess('Image uploadée avec succès');
      
      // Recharger les images après l'upload
      await loadImages();
      
      return result;
    } catch (error) {
      handleError(error);
      return null;
    } finally {
      setUploading(false);
      setUploadProgress(0);
      window.removeEventListener('upload-progress', handleProgress);
    }
  }, [productId, validationOptions, handleError, handleSuccess, loadImages]);

  // Upload plusieurs images
  const uploadImages = useCallback(async (files, primaryIndex = 0) => {
    if (!productId) {
      handleError(new Error('ID du produit requis pour l\'upload'));
      return null;
    }

    // Valider tous les fichiers
    const validationErrors = [];
    const validFiles = [];

    files.forEach((file, index) => {
      const validation = uploadService.validateImageFile(file, validationOptions);
      if (!validation.isValid) {
        validationErrors.push(`${file.name}: ${validation.errors.join(', ')}`);
      } else {
        validFiles.push(file);
      }
    });

    if (validationErrors.length > 0) {
      handleError(new Error(`Erreurs de validation:\n${validationErrors.join('\n')}`));
      return null;
    }

    if (validFiles.length === 0) {
      handleError(new Error('Aucun fichier valide à uploader'));
      return null;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const result = await uploadService.uploadProductImages(productId, validFiles, primaryIndex);
      
      if (result.failed.length > 0) {
        handleError(new Error(`${result.failed.length}/${result.total} images ont échoué l'upload`));
      } else {
        handleSuccess(`${result.successful.length} images uploadées avec succès`);
      }
      
      // Recharger les images après l'upload
      await loadImages();
      
      return result;
    } catch (error) {
      handleError(error);
      return null;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  }, [productId, validationOptions, handleError, handleSuccess, loadImages]);

  // Supprimer une image
  const deleteImage = useCallback(async (imageId) => {
    if (!productId) {
      handleError(new Error('ID du produit requis pour la suppression'));
      return false;
    }

    try {
      await uploadService.deleteProductImage(productId, imageId);
      handleSuccess('Image supprimée avec succès');
      
      // Recharger les images après la suppression
      await loadImages();
      
      return true;
    } catch (error) {
      handleError(error);
      return false;
    }
  }, [productId, handleError, handleSuccess, loadImages]);

  // Définir une image comme principale
  const setPrimaryImage = useCallback(async (imageId) => {
    if (!productId) {
      handleError(new Error('ID du produit requis'));
      return false;
    }

    try {
      await uploadService.setPrimaryImage(productId, imageId);
      handleSuccess('Image principale définie avec succès');
      
      // Recharger les images après la modification
      await loadImages();
      
      return true;
    } catch (error) {
      handleError(error);
      return false;
    }
  }, [productId, handleError, handleSuccess, loadImages]);

  // Sélectionner une image
  const selectImage = useCallback((index) => {
    setSelectedImageIndex(index);
  }, []);

  // Créer des URLs de prévisualisation pour des fichiers locaux
  const createPreviews = useCallback((files) => {
    cleanupPreviewUrls();
    
    const urls = files.map(file => uploadService.createPreviewUrl(file));
    previewUrlsRef.current = urls;
    setPreviewUrls(urls);
    
    return urls;
  }, [cleanupPreviewUrls]);

  // Obtenir l'image principale
  const primaryImage = images.find(img => img.isPrimary) || images[0];

  // Obtenir les URLs normalisées des images
  const normalizedImages = uploadService.normalizeImageUrls(
    images.map(img => img.imageUrl),
    API_BASE_URL
  );

  return {
    // État
    images,
    loading,
    uploading,
    uploadProgress,
    selectedImageIndex,
    previewUrls,
    primaryImage,
    normalizedImages,
    
    // Actions
    loadImages,
    uploadImage,
    uploadImages,
    deleteImage,
    setPrimaryImage,
    selectImage,
    createPreviews,
    cleanupPreviewUrls,
  };
}

export default useProductImages;
