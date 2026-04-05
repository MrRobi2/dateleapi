import * as XLSX from 'xlsx';

/**
 * Export sales data to Excel with multiple sheets
 * @param {Array} sales - Array of sales data
 * @param {Object} analytics - Analytics data
 */
export const exportToExcel = (sales, analytics) => {
  try {
    console.log('Starting Excel export with', sales.length, 'sales records');
    
    const workbook = XLSX.utils.book_new();

    // Sheet 1: All Sales
    const salesData = sales.map((sale) => ({
      'ID': sale.id,
      'Data': sale.time ? new Date(sale.time).toLocaleDateString('ro-RO') : 'N/A',
      'Ora': sale.time ? new Date(sale.time).toLocaleTimeString('ro-RO') : 'N/A',
      'Contact': `${sale.contact_firstname || ''} ${sale.contact_lastname || ''}`.trim(),
      'Email': sale.contact_email || 'N/A',
      'Telefon': sale.contact_phone || 'N/A',
      'Oras': sale.billing_city || 'N/A',
      'Judet': sale.billing_judet || 'N/A',
      'Total': `${(parseFloat(sale.value_total) || 0).toFixed(2)} RON`,
      'Metoda Plata': sale.payment_method || 'N/A',
      'Status': sale.status || 'N/A',
    }));
    
    if (salesData.length > 0) {
      const salesSheet = XLSX.utils.json_to_sheet(salesData);
      XLSX.utils.book_append_sheet(workbook, salesSheet, 'Toate Comenzile');
      console.log('Added sales sheet');
    }

    // Sheet 2: Sales Summary
    if (analytics && analytics.summary) {
      const summary = analytics.summary;
      const summaryData = [
        ['Metric', 'Valoare'],
        ['Total Comenzi', summary.total_orders || 0],
        ['Total Venit', `${(summary.revenue_total || 0).toFixed(2)} RON`],
        ['Comanda Medie', `${((summary.revenue_total || 0) / (summary.total_orders || 1)).toFixed(2)} RON`],
      ];
      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Rezumat');
      console.log('Added summary sheet');
    }

    // Sheet 3: By Category
    if (analytics && analytics.byCategory) {
      const categoryData = [
        ['Categorie', 'Numar Comenzi', 'Total Venit'],
        ...Object.entries(analytics.byCategory).map(([category, data]) => [
          category || 'Necunoscuta',
          data.count || 0,
          `${(data.revenue || 0).toFixed(2)} RON`,
        ]),
      ];
      const categorySheet = XLSX.utils.aoa_to_sheet(categoryData);
      XLSX.utils.book_append_sheet(workbook, categorySheet, 'Categorii');
      console.log('Added category sheet');
    }

    // Sheet 4: By Payment Method
    if (analytics && analytics.byPaymentMethod) {
      const paymentData = [
        ['Metoda Plata', 'Numar Comenzi', 'Total Venit'],
        ...Object.entries(analytics.byPaymentMethod).map(([method, data]) => [
          method || 'Necunoscuta',
          data.count || 0,
          `${(data.revenue || 0).toFixed(2)} RON`,
        ]),
      ];
      const paymentSheet = XLSX.utils.aoa_to_sheet(paymentData);
      XLSX.utils.book_append_sheet(workbook, paymentSheet, 'Metode Plata');
      console.log('Added payment method sheet');
    }

    // Sheet 5: By City
    if (analytics && analytics.byCity) {
      const cityData = [
        ['Oras', 'Numar Comenzi', 'Total Venit'],
        ...Object.entries(analytics.byCity).map(([city, data]) => [
          city || 'Necunoscuta',
          data.count || 0,
          `${(data.revenue || 0).toFixed(2)} RON`,
        ]),
      ];
      const citySheet = XLSX.utils.aoa_to_sheet(cityData);
      XLSX.utils.book_append_sheet(workbook, citySheet, 'Orase');
      console.log('Added city sheet');
    }

    // Auto-size columns for better readability
    const allSheets = workbook.SheetNames;
    allSheets.forEach((sheetName) => {
      const worksheet = workbook.Sheets[sheetName];
      const colWidths = [];
      const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');

      for (let C = range.s.c; C <= range.e.c; ++C) {
        let maxLength = 0;
        for (let R = range.s.r; R <= range.e.r; ++R) {
          const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
          if (worksheet[cellAddress]) {
            const cellValue = worksheet[cellAddress].v;
            maxLength = Math.max(
              maxLength, 
              cellValue ? cellValue.toString().length : 0
            );
          }
        }
        colWidths.push({ wch: Math.min(maxLength + 2, 50) });
      }
      worksheet['!cols'] = colWidths;
    });

    // Generate filename with current timestamp
    const now = new Date();
    const dateStr = now.toLocaleDateString('ro-RO').replace(/\//g, '-');
    const timeStr = now.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/:/g, '-');
    const filename = `Export_Comenzi_${dateStr}_${timeStr}.xlsx`;

    console.log('Writing file:', filename);
    // Write file using the proper method
    XLSX.writeFile(workbook, filename, { bookType: 'xlsx', type: 'array' });
    
    console.log('Export completed successfully');
    alert('Datele au fost exportate cu succes!');
    return true;
  } catch (error) {
    console.error('Error exporting to Excel:', error);
    alert('Eroare la exportarea in Excel: ' + error.message);
    return false;
  }
};
