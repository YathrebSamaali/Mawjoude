// src/admin/utils/tableActions.js
import { useState, useEffect } from 'react';
import usePagination from '../../shared/hooks/usePagination';
import { formatPrice } from '../../shared/utils/formatters';
/**
 * ============================================
 * PAGINATION
 * ============================================
 */

/**
 * Pagine un tableau d'items
 * @param {Array} items - Liste des items à paginer
 * @param {number} currentPage - Page actuelle (défaut: 1)
 * @param {number} pageSize - Nombre d'items par page (défaut: 10)
 * @returns {Object} - { items, totalPages, currentPage, hasPrev, hasNext, totalItems, pageSize, startIndex, endIndex }
 */
export function paginateItems(items = [], currentPage = 1, pageSize = 5) {
  const safeItems = Array.isArray(items) ? items : [];
  const totalItems = safeItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  
  return {
    items: safeItems.slice(startIndex, endIndex),
    totalPages,
    currentPage: safePage,
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages,
    totalItems,
    pageSize,
    startIndex,
    endIndex,
    // Alias pour compatibilité
    total: totalItems,
    page: safePage,
    limit: pageSize,
  };
}

/**
 * Crée un hook de pagination personnalisé
 * @param {Array} items - Liste des items
 * @param {number} initialPage - Page initiale
 * @param {number} pageSize - Taille de page
 * @returns {Object} - État et fonctions de pagination
 */
export function usePaginationState(items = [], initialPage = 1, pageSize = 10) {
  // use shared pagination hook for consistent behavior
  const { page, limit, total, totalPages, nextPage, prevPage, goToPage, updateTotal, setLimit, setPage } = usePagination(initialPage, pageSize);

  useEffect(() => {
    // when items change, update total so pagination reflects client-side dataset
    const totalItems = Array.isArray(items) ? items.length : 0;
    updateTotal(totalItems);
    // ensure current page is within bounds
    if (page > Math.max(1, Math.ceil(totalItems / limit))) {
      setPage(1);
    }
  }, [items, updateTotal, page, limit, setPage]);

  const startIndex = (page - 1) * limit;
  const endIndex = Math.min(startIndex + limit, Array.isArray(items) ? items.length : 0);
  const pagedItems = Array.isArray(items) ? items.slice(startIndex, endIndex) : [];

  return {
    items: pagedItems,
    total: total,
    totalPages,
    page,
    limit,
    hasNext: page < totalPages,
    hasPrev: page > 1,
    startIndex,
    endIndex,
    setPage,
    setLimit,
    goToPage,
    nextPage,
    prevPage,
  };
}

/**
 * ============================================
 * EXPORT CSV
 * ============================================
 */

/**
 * Construit le contenu CSV à partir des données
 * @param {Array} rows - Lignes de données
 * @param {Array} headers - En-têtes de colonnes [{ key, label }]
 * @param {string} separator - Séparateur (défaut: ',')
 * @returns {string} - Contenu CSV
 */
export function buildCsvContent(rows = [], headers = [], separator = ',') {
  const safeRows = Array.isArray(rows) ? rows : [];
  const safeHeaders = Array.isArray(headers) ? headers : [];
  
  if (safeHeaders.length === 0) {
    return '';
  }
  
  const csvRows = [];
  
  // Ajouter l'en-tête
  const headerLine = safeHeaders.map((header) => {
    return header.label || header.key || '';
  }).join(separator);
  csvRows.push(headerLine);
  
  // Ajouter les données
  safeRows.forEach((row) => {
    const values = safeHeaders.map((header) => {
      let value = row[header.key] !== undefined ? row[header.key] : '';
      
      if (typeof value === 'string') {
        value = value.replace(/\n/g, ' ').replace(/"/g, '""');
        if (value.includes(separator) || value.includes('"') || value.includes('\n')) {
          value = `"${value}"`;
        }
      }
      return String(value ?? '');
    });
    csvRows.push(values.join(separator));
  });
  
  return csvRows.join('\n');
}

/**
 * Télécharge un fichier CSV
 * @param {string} filename - Nom du fichier
 * @param {Array} rows - Lignes de données
 * @param {Array} headers - En-têtes de colonnes [{ key, label }]
 * @param {string} separator - Séparateur (défaut: ',')
 */
export function downloadCsv(filename, rows, headers, separator = ',') {
  if (!filename) {
    console.error('Erreur: filename est requis');
    return;
  }
  
  if (!Array.isArray(rows) || rows.length === 0) {
    console.warn('Aucune donnée à exporter');
    return;
  }
  
  if (!Array.isArray(headers) || headers.length === 0) {
    console.error('Erreur: headers est requis');
    return;
  }
  
  const safeFilename = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  const content = buildCsvContent(rows, headers, separator);
  const bom = '\uFEFF'; // UTF-8 BOM pour Excel
  const blob = new Blob([bom + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exporte un tableau en CSV avec interface simplifiée
 * @param {Array} data - Données à exporter
 * @param {string} filename - Nom du fichier
 * @param {Array} columns - Colonnes [{ key, label }]
 * @param {string} separator - Séparateur
 */
export function exportToCSV(data, filename = 'export', columns = [], separator = ',') {
  let headers = columns;
  if (headers.length === 0 && data.length > 0) {
    headers = Object.keys(data[0]).map(key => ({ key, label: key }));
  }
  downloadCsv(filename, data, headers, separator);
}

/**
 * ============================================
 * EXPORT EXCEL (HTML Table)
 * ============================================
 */

/**
 * Construit le contenu HTML pour Excel
 * @param {Array} rows - Lignes de données
 * @param {Array} headers - En-têtes de colonnes [{ key, label }]
 * @param {string} title - Titre du tableau
 * @returns {string} - Contenu HTML
 */
export function buildExcelContent(rows = [], headers = [], title = '') {
  const safeRows = Array.isArray(rows) ? rows : [];
  const safeHeaders = Array.isArray(headers) ? headers : [];
  
  let html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
  html += '<head><meta charset="UTF-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Sheet1</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head>';
  html += '<body>';
  
  if (title) {
    html += `<h2>${title}</h2>`;
  }
  
  html += '<table border="1" cellpadding="5" cellspacing="0">';
  
  // En-tête
  html += '<thead><tr>';
  safeHeaders.forEach(header => {
    html += `<th><strong>${header.label || header.key || ''}</strong></th>`;
  });
  html += '</tr></thead>';
  
  // Corps
  html += '<tbody>';
  safeRows.forEach(row => {
    html += '<tr>';
    safeHeaders.forEach(header => {
      const value = row[header.key] !== undefined ? row[header.key] : '';
      html += `<td>${value}</td>`;
    });
    html += '</tr>';
  });
  html += '</tbody></table></body></html>';
  
  return html;
}

/**
 * Télécharge un fichier Excel (HTML)
 * @param {string} filename - Nom du fichier
 * @param {Array} rows - Lignes de données
 * @param {Array} headers - En-têtes de colonnes [{ key, label }]
 * @param {string} title - Titre
 */
export function downloadExcel(filename, rows, headers, title = '') {
  if (!filename) {
    console.error('Erreur: filename est requis');
    return;
  }
  
  if (!Array.isArray(rows) || rows.length === 0) {
    console.warn('Aucune donnée à exporter');
    return;
  }
  
  const safeFilename = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  const content = buildExcelContent(rows, headers, title);
  const blob = new Blob([content], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJson(filename, rows) {
  if (!filename) {
    console.error('Erreur: filename est requis');
    return;
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    console.warn('Aucune donnée à exporter');
    return;
  }

  const safeFilename = filename.endsWith('.json') ? filename : `${filename}.json`;
  const content = JSON.stringify(rows, null, 2);
  const blob = new Blob([content], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * ============================================
 * STATISTIQUES
 * ============================================
 */

/**
 * Calcule les statistiques d'un tableau
 * @param {Array} items - Liste des items
 * @param {string} key - Clé pour le calcul (optionnel)
 * @returns {Object} - { total, count, average, min, max, sum, median }
 */
export function calculateStats(items = [], key = null) {
  const safeItems = Array.isArray(items) ? items : [];
  
  if (safeItems.length === 0) {
    return { total: 0, count: 0, average: 0, min: 0, max: 0, sum: 0, median: 0 };
  }
  
  if (key) {
    const values = safeItems
      .map(item => parseFloat(item[key]) || 0)
      .filter(v => !isNaN(v));
    
    const count = values.length;
    if (count === 0) {
      return { total: 0, count: 0, average: 0, min: 0, max: 0, sum: 0, median: 0 };
    }
    
    const sum = values.reduce((acc, val) => acc + val, 0);
    const average = sum / count;
    const min = Math.min(...values);
    const max = Math.max(...values);
    
    // Médiane
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    
    return { total: sum, count, average, min, max, sum, median };
  }
  
  return {
    total: safeItems.length,
    count: safeItems.length,
    average: 0,
    min: 0,
    max: 0,
    sum: 0,
    median: 0,
  };
}

/**
 * ============================================
 * GROUPEMENT ET TRI
 * ============================================
 */

/**
 * Groupe un tableau par une clé
 * @param {Array} items - Liste des items
 * @param {string} key - Clé de regroupement
 * @param {Function} transform - Fonction de transformation (optionnel)
 * @returns {Object} - Objet groupé
 */
export function groupByKey(items = [], key, transform = null) {
  const safeItems = Array.isArray(items) ? items : [];
  
  if (!key) {
    return { total: safeItems.length };
  }
  
  const result = safeItems.reduce((groups, item) => {
    const groupKey = item[key] !== undefined ? String(item[key]) : 'undefined';
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(transform ? transform(item) : item);
    return groups;
  }, {});
  
  return result;
}

/**
 * Compte les occurrences par clé
 * @param {Array} items - Liste des items
 * @param {string} key - Clé de comptage
 * @returns {Object} - { key: count }
 */
export function countByKey(items = [], key) {
  const safeItems = Array.isArray(items) ? items : [];
  
  if (!key) {
    return { total: safeItems.length };
  }
  
  return safeItems.reduce((counts, item) => {
    const value = item[key] !== undefined ? String(item[key]) : 'undefined';
    counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});
}

/**
 * Filtre un tableau par recherche multiple
 * @param {Array} items - Liste des items
 * @param {string} searchTerm - Terme de recherche
 * @param {Array} searchKeys - Clés à rechercher
 * @param {boolean} caseSensitive - Sensible à la casse
 * @returns {Array} - Items filtrés
 */
export function filterBySearch(items = [], searchTerm = '', searchKeys = [], caseSensitive = false) {
  const safeItems = Array.isArray(items) ? items : [];
  
  if (!searchTerm || searchTerm.trim() === '') {
    return safeItems;
  }
  
  const term = caseSensitive ? searchTerm.trim() : searchTerm.toLowerCase().trim();
  
  return safeItems.filter(item => {
    return searchKeys.some(key => {
      const value = item[key];
      if (value === undefined || value === null) return false;
      const str = caseSensitive ? String(value) : String(value).toLowerCase();
      return str.includes(term);
    });
  });
}

/**
 * Trie un tableau par une clé
 * @param {Array} items - Liste des items
 * @param {string} key - Clé de tri
 * @param {string} order - 'asc' ou 'desc'
 * @param {Function} customSort - Fonction de tri personnalisée
 * @returns {Array} - Items triés
 */
export function sortByKey(items = [], key, order = 'asc', customSort = null) {
  const safeItems = Array.isArray(items) ? items : [];
  
  if (!key) return safeItems;
  
  return [...safeItems].sort((a, b) => {
    if (customSort) {
      return order === 'asc' ? customSort(a, b) : customSort(b, a);
    }
    
    const aVal = a[key] !== undefined ? a[key] : '';
    const bVal = b[key] !== undefined ? b[key] : '';
    
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return order === 'asc' ? aVal - bVal : bVal - aVal;
    }
    
    if (aVal instanceof Date && bVal instanceof Date) {
      return order === 'asc' ? aVal.getTime() - bVal.getTime() : bVal.getTime() - aVal.getTime();
    }
    
    const aStr = String(aVal).toLowerCase();
    const bStr = String(bVal).toLowerCase();
    return order === 'asc' 
      ? aStr.localeCompare(bStr) 
      : bStr.localeCompare(aStr);
  });
}

/**
 * ============================================
 * TRANSFORMATIONS
 * ============================================
 */

/**
 * Transforme un tableau en objet clé-valeur
 * @param {Array} items - Liste des items
 * @param {string} keyField - Champ à utiliser comme clé
 * @param {string} valueField - Champ à utiliser comme valeur
 * @returns {Object} - Objet clé-valeur
 */
export function arrayToObject(items = [], keyField = 'id', valueField = null) {
  const safeItems = Array.isArray(items) ? items : [];
  const result = {};
  
  safeItems.forEach(item => {
    const key = item[keyField];
    if (key !== undefined) {
      result[key] = valueField ? item[valueField] : item;
    }
  });
  
  return result;
}

/**
 * Extrait une colonne d'un tableau
 * @param {Array} items - Liste des items
 * @param {string} key - Clé à extraire
 * @returns {Array} - Valeurs extraites
 */
export function extractColumn(items = [], key) {
  const safeItems = Array.isArray(items) ? items : [];
  return safeItems.map(item => item[key]);
}

/**
 * Dédoublonne un tableau
 * @param {Array} items - Liste des items
 * @param {string} key - Clé de dédoublonnage
 * @returns {Array} - Tableau dédoublonné
 */
export function uniqueByKey(items = [], key) {
  const safeItems = Array.isArray(items) ? items : [];
  const seen = new Set();
  return safeItems.filter(item => {
    const value = item[key];
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

/**
 * ============================================
 * FORMATAGE
 * ============================================
 */

/**
 * Formate un nombre en devise
 * @param {number} amount - Montant
 * @param {string} currency - Symbole de devise
 * @returns {string} - Montant formaté
 */
export function formatCurrency(amount, currency = 'TND') {
  // Delegate to shared formatter for consistent formatting
  try {
    return formatPrice(amount, currency);
  } catch {
    if (isNaN(amount)) return `${currency} 0.00`;
    return `${currency} ${parseFloat(amount).toFixed(2)}`;
  }
}

/**
 * Formate une date
 * @param {string|Date} date - Date à formater
 * @param {string} format - Format (défaut: 'DD/MM/YYYY')
 * @returns {string} - Date formatée
 */
export function formatDate(date, format = 'DD/MM/YYYY') {
  if (!date) return '-';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return '-';
    
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    
    const replacements = {
      'DD': day,
      'MM': month,
      'YYYY': year,
      'YY': String(year).slice(-2),
    };
    
    let result = format;
    Object.entries(replacements).forEach(([key, value]) => {
      result = result.replace(key, value);
    });
    return result;
  } catch {
    return '-';
  }
}

/**
 * ============================================
 * EXPORTS PAR DÉFAUT
 * ============================================
 */

export default {
  // Pagination
  paginateItems,
  usePaginationState,
  
  // Export CSV
  buildCsvContent,
  downloadCsv,
  exportToCSV,
  
  // Export Excel
  buildExcelContent,
  downloadExcel,
  
  // Statistiques
  calculateStats,
  countByKey,
  
  // Groupement et tri
  groupByKey,
  filterBySearch,
  sortByKey,
  
  // Transformations
  arrayToObject,
  extractColumn,
  uniqueByKey,
  
  // Formatage
  formatCurrency,
  formatDate,
};