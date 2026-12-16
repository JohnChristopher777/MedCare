import { useEffect, useState } from 'react';
import { CheckCircle, Clock, Download, Phone, Receipt, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAppStore } from '../../store';
import { billingService } from '../../services/billingService';
import type { Bill } from '../../services/billingService';
import { generateInvoicePDF } from '../../utils/pdfGenerator';
import hospitalData from '../../data/hospitalDetails.json';

export const PatientBilling = () => {
  const [bills, setBills] = useState<Bill[]>([]);
  const { user } = useAppStore();

  useEffect(() => {
    if (!user) return;
    return billingService.subscribePatientBills(user.uid, setBills);
  }, [user]);

  return <div className="space-y-6">
    <div><p className="text-sm font-bold uppercase tracking-[0.12em] text-primary">Financial records</p><h1 className="mt-2 text-3xl font-bold">Billing & invoices</h1><p className="mt-2 text-text-secondary">Review charges and download an invoice for your records.</p></div>
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-4">
        {bills.length === 0 ? <Card className="py-12 text-center"><Receipt className="mx-auto h-11 w-11 text-primary/35" /><h2 className="mt-4 text-lg font-bold">No invoices</h2><p className="mt-2 text-sm text-text-secondary">There are no invoices linked to your patient account.</p></Card> : bills.map((bill) => <Card key={bill.id} className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-4"><span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${bill.status === 'paid' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}><Receipt className="h-5 w-5" /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{bill.description}</h2><span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${bill.status === 'paid' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>{bill.status === 'paid' ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}{bill.status}</span></div><p className="mt-1 text-sm text-text-secondary">Invoice {bill.id?.slice(0, 8)} · {new Date(bill.createdAt).toLocaleDateString()}</p></div></div>
          <div className="flex items-center justify-between gap-4 sm:justify-end"><p className="text-xl font-bold">${bill.amount.toFixed(2)}</p><Button variant="outline" size="icon" onClick={() => { generateInvoicePDF(bill); toast.success('Invoice downloaded'); }} aria-label={`Download invoice for ${bill.description}`}><Download className="h-4 w-4" /></Button></div>
        </Card>)}
      </div>
      <Card className="h-fit border-0 bg-gradient-to-br from-[#8f1532] via-primary to-[#5f1024] text-white"><ShieldCheck className="h-7 w-7 text-red-100" /><h2 className="mt-4 text-lg font-bold">Secure billing support</h2><p className="mt-2 text-sm leading-6 text-red-50/80">Online payment is unavailable until a verified payment provider is connected. Contact the billing desk to pay or resolve an invoice.</p><a href={`tel:${hospitalData.contact.phone.replace(/[^+\d]/g, '')}`} className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-btn border border-white/30 px-4 font-semibold text-white hover:bg-white/10"><Phone className="h-4 w-4" /> Call billing desk</a></Card>
    </div>
  </div>;
};
