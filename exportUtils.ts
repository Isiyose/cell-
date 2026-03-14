import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const generateCertificate = (citizen: any) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(40);
  doc.text('REPUBLIC OF RWANDA', 105, 20, { align: 'center' });
  
  doc.setFontSize(14);
  doc.text('KIGALI CITY', 105, 30, { align: 'center' });
  doc.text('KICUKIRO DISTRICT', 105, 37, { align: 'center' });
  doc.text('GATENGA SECTOR', 105, 44, { align: 'center' });
  doc.text('NYANZA CELL', 105, 51, { align: 'center' });
  doc.text('TABA VILLAGE', 105, 58, { align: 'center' });
  
  doc.setLineWidth(0.5);
  doc.line(20, 62, 190, 62);
  
  // Title
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('CERTIFICATE OF RESIDENCE', 105, 75, { align: 'center' });
  
  // Photo if available
  if (citizen.photoUrl) {
    try {
      doc.addImage(citizen.photoUrl, 'JPEG', 160, 10, 30, 35);
    } catch (e) {
      console.error("Could not add image to PDF", e);
    }
  }
  
  // Content
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  
  const date = new Date().toLocaleDateString();
  doc.text(`Date: ${date}`, 190, 85, { align: 'right' });
  
  const content = `This is to certify that Mr./Ms. ${citizen.firstName} ${citizen.lastName}, 
holder of National ID No: ${citizen.nationalId}, 
born on ${citizen.dob}, 
is a resident of TABA Village, NYANZA Cell, GATENGA Sector, KICUKIRO District.

He/She belongs to Isibo: ${citizen.isibo || 'N/A'}.

This certificate is issued to serve for any legal administrative purposes.`;

  doc.text(content, 20, 100, { maxWidth: 170, lineHeightFactor: 1.5 });
  
  // Signature area
  doc.text('Village Leader of Taba', 140, 160, { align: 'center' });
  doc.text('(Seal & Signature)', 140, 180, { align: 'center' });
  
  doc.save(`Certificate_${citizen.name.replace(/\s+/g, '_')}.pdf`);
};

export const generateIDCard = (citizen: any) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [85.6, 54] // Standard ID card size
  });
  
  // Background
  doc.setFillColor(240, 245, 255);
  doc.rect(0, 0, 85.6, 54, 'F');
  
  // Header
  doc.setFillColor(30, 58, 138); // Dark blue
  doc.rect(0, 0, 85.6, 12, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('TABA VILLAGE CITIZEN ID', 42.8, 8, { align: 'center' });
  
  // Photo
  if (citizen.photoUrl) {
    try {
      doc.addImage(citizen.photoUrl, 'JPEG', 5, 15, 20, 25);
    } catch (e) {
      doc.setDrawColor(200);
      doc.setFillColor(255, 255, 255);
      doc.rect(5, 15, 20, 25, 'FD');
      doc.setTextColor(150);
      doc.setFontSize(6);
      doc.text('PHOTO', 15, 28, { align: 'center' });
    }
  } else {
    doc.setDrawColor(200);
    doc.setFillColor(255, 255, 255);
    doc.rect(5, 15, 20, 25, 'FD');
    doc.setTextColor(150);
    doc.setFontSize(6);
    doc.text('PHOTO', 15, 28, { align: 'center' });
  }
  
  // Details
  doc.setTextColor(0);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('NAME:', 28, 18);
  doc.setFont('helvetica', 'normal');
  doc.text(`${citizen.firstName} ${citizen.lastName}`, 28, 22);
  
  doc.setFont('helvetica', 'bold');
  doc.text('ID NUMBER:', 28, 28);
  doc.setFont('helvetica', 'normal');
  doc.text(citizen.nationalId, 28, 32);
  
  doc.setFont('helvetica', 'bold');
  doc.text('ISIBO:', 28, 38);
  doc.setFont('helvetica', 'normal');
  doc.text(citizen.isibo || 'N/A', 28, 42);
  
  doc.setFont('helvetica', 'bold');
  doc.text('DOB:', 5, 45);
  doc.setFont('helvetica', 'normal');
  doc.text(citizen.dob ? citizen.dob.toString() : 'N/A', 15, 45);
  
  // Footer
  doc.setFontSize(5);
  doc.text('Issued by Taba Village Administration', 42.8, 51, { align: 'center' });
  
  doc.save(`ID_Card_${citizen.name.replace(/\s+/g, '_')}.pdf`);
};

export const exportToExcel = (data: any[], fileName: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};
