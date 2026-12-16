import jsPDF from 'jspdf';
import type { Bill } from '../services/billingService';
import type { Prescription } from '../services/prescriptionService';

export const generateInvoicePDF = (bill: Bill) => {
  const doc = new jsPDF();
  
  // Hospital Header
  doc.setFontSize(22);
  doc.setTextColor(200, 30, 58);
  doc.text('Med+ Care', 20, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Connected medical care and records', 20, 28);
  doc.text('123 Health Ave, Medical District', 20, 33);
  
  // Invoice Details
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text('INVOICE', 150, 20);
  
  doc.setFontSize(10);
  doc.text(`Invoice ID: ${bill.id}`, 150, 28);
  doc.text(`Date: ${new Date(bill.createdAt).toLocaleDateString()}`, 150, 33);
  doc.text(`Status: ${bill.status.toUpperCase()}`, 150, 38);
  
  // Patient Details
  doc.setFontSize(12);
  doc.text('Bill To:', 20, 50);
  doc.setFontSize(10);
  doc.text(`Patient: ${bill.patientName}`, 20, 57);
  doc.text(`Patient ID: ${bill.patientId}`, 20, 62);
  
  // Line Items Header
  doc.setFillColor(240, 240, 240);
  doc.rect(20, 75, 170, 10, 'F');
  doc.setFontSize(11);
  doc.text('Description', 25, 82);
  doc.text('Amount', 160, 82);
  
  // Line Item
  doc.setFontSize(10);
  doc.text(bill.description, 25, 95);
  doc.text(`$${bill.amount.toFixed(2)}`, 160, 95);
  
  // Total
  doc.line(20, 110, 190, 110);
  doc.setFontSize(14);
  doc.text('Total:', 120, 120);
  doc.text(`$${bill.amount.toFixed(2)}`, 160, 120);
  
  if (bill.status === 'paid' && bill.paidAt) {
    doc.setFontSize(10);
    doc.setTextColor(34, 197, 94); // Success color
    doc.text(`Paid via ${bill.paymentMethod} on ${new Date(bill.paidAt).toLocaleDateString()}`, 20, 120);
  }
  
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(`Verification reference: ${bill.id}`, 20, 270);
  
  // Footer text
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.text('Thank you for choosing Med+.', 105, 285, { align: 'center' });

  // Save the PDF
  doc.save(`Invoice_${bill.id}.pdf`);
};

export const generatePrescriptionPDF = (prescription: Prescription) => {
  const doc = new jsPDF();
  
  // Hospital Header
  doc.setFontSize(22);
  doc.setTextColor(200, 30, 58);
  doc.text('Med+ Care', 20, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Connected medical care and records', 20, 28);
  doc.text('123 Health Ave, Medical District', 20, 33);
  
  // Title
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text('DIGITAL PRESCRIPTION', 120, 20);
  
  doc.setFontSize(10);
  doc.text(`Rx ID: ${prescription.id}`, 120, 28);
  doc.text(`Date: ${new Date(prescription.createdAt).toLocaleDateString()}`, 120, 33);
  doc.text(`Status: ${prescription.status.toUpperCase()}`, 120, 38);
  
  // Details
  doc.setFontSize(12);
  doc.text(`Doctor: ${prescription.doctorName}`, 20, 50);
  doc.text(`Patient: ${prescription.patientName}`, 20, 57);
  doc.text(`Patient ID: ${prescription.patientId}`, 20, 62);
  
  // Rx Symbol
  doc.setFontSize(24);
  doc.text('Rx', 20, 75);
  
  // Medications
  doc.setFontSize(11);
  let y = 90;
  prescription.items.forEach((item, index) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${index + 1}. ${item.med}`, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.text(`Dosage: ${item.dose} | Frequency: ${item.freq}`, 25, y + 6);
    y += 15;
  });
  
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(`Verification reference: ${prescription.id}`, 20, 270);
  
  doc.save(`Prescription_${prescription.id}.pdf`);
};
