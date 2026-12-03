// src/admin/hooks/useAdminExport.js
import { useState } from 'react';
import jsPDF from 'jspdf';

export function useAdminExport() {
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const exportData = async (data, format = 'csv', filename = 'export') => {
    setExporting(true);
    setProgress(0);
    setError(null);

    try {
      let content = '';
      let mimeType = '';

      switch(format) {
        case 'csv':
          content = convertToCSV(data);
          mimeType = 'text/csv';
          break;
        case 'json':
          content = JSON.stringify(data, null, 2);
          mimeType = 'application/json';
          break;
        case 'excel':
          // Pour Excel, on utilise du HTML table ou xlsx
          content = convertToHTMLTable(data);
          mimeType = 'application/vnd.ms-excel';
          break;
        case 'pdf':
          content = convertToPDF(data);
          mimeType = 'application/pdf';
          break;
        default:
          content = JSON.stringify(data, null, 2);
          mimeType = 'application/json';
      }

      // Simuler progression
      for (let i = 0; i <= 100; i += 10) {
        setProgress(i);
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      // Télécharger le fichier
      if (format === 'pdf' && content instanceof jsPDF) {
        // Pour PDF, utiliser la méthode save de jsPDF
        content.save(`${filename}.pdf`);
      } else {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      setProgress(100);
      return { success: true };
    } catch (err) {
      setError(err.message || 'Erreur d\'export');
      return { success: false, error: err.message };
    } finally {
      setTimeout(() => {
        setExporting(false);
        setProgress(0);
      }, 1000);
    }
  };

  const convertToCSV = (data) => {
    if (!data || data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const rows = data.map(row => headers.map(header => row[header] || '').join(','));
    return [headers.join(','), ...rows].join('\n');
  };

  const convertToHTMLTable = (data) => {
    if (!data || data.length === 0) return '';
    const headers = Object.keys(data[0]);
    let html = '<table border="1">';
    html += '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
    html += data.map(row => 
      '<tr>' + headers.map(h => `<td>${row[h] || ''}</td>`).join('') + '</tr>'
    ).join('');
    html += '</table>';
    return html;
  };

  const convertToPDF = (data) => {
    if (!data || data.length === 0) return null;
    
    const doc = new jsPDF();
    const headers = Object.keys(data[0]);
    
    // Configuration de la page
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const tableWidth = pageWidth - (margin * 2);
    
    // Titre
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Export de données', margin, 20);
    
    // Configuration des colonnes
    const colWidths = headers.map(() => tableWidth / headers.length);
    const rowHeight = 10;
    let y = 35;
    
    // En-têtes du tableau
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(200, 200, 200);
    
    headers.forEach((header, index) => {
      const x = margin + (colWidths[index] * index);
      doc.rect(x, y, colWidths[index], rowHeight, 'F');
      doc.text(header, x + 2, y + 7);
    });
    
    y += rowHeight;
    
    // Données du tableau
    doc.setFont('helvetica', 'normal');
    
    data.forEach((row, rowIndex) => {
      // Vérifier si on a besoin d'une nouvelle page
      if (y + rowHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      
      headers.forEach((header, index) => {
        const x = margin + (colWidths[index] * index);
        const cellValue = String(row[header] || '');
        
        // Tracer la bordure de la cellule
        doc.rect(x, y, colWidths[index], rowHeight);
        
        // Ajouter le texte (tronqué si nécessaire)
        const maxWidth = colWidths[index] - 4;
        const truncatedText = doc.splitTextToSize(cellValue, maxWidth);
        doc.text(truncatedText[0], x + 2, y + 7);
      });
      
      y += rowHeight;
    });
    
    return doc;
  };

  return {
    exportData,
    exporting,
    progress,
    error
  };
}

export default useAdminExport;