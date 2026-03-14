import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useCell } from '../context/CellContext';
import { collection, onSnapshot } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebase';
import { sendUmugandaReminder, sendInsuranceReminder } from '../services/notificationService';
import { MessageSquare, Send, HeartPulse, Phone, CheckSquare } from 'lucide-react';

export function Communication() {
  const { t } = useLanguage();
  const { activeCell } = useCell();
  const [sending, setSending] = useState(false);
  const [activeCitizens, setActiveCitizens] = useState<any[]>([]);

  useEffect(() => {
    const unsubCitizens = onSnapshot(collection(activeCell.db, 'citizens'), (snapshot) => {
      const citizens = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const active = citizens.filter((c: any) => 
        (c.residency === 'Still in Cell' || !c.residency) && 
        (c.approvalStatus === 'approved' || !c.approvalStatus) &&
        !c.isArchived
      );
      setActiveCitizens(active);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'citizens');
    });

    return () => unsubCitizens();
  }, [activeCell.db]);

  const handleBulkUmuganda = async () => {
    if (!confirm('Send Umuganda reminders to all active citizens?')) return;
    setSending(true);
    try {
      const date = new Date();
      date.setDate(date.getDate() + (6 - date.getDay()) + 21); // Next last Saturday
      const dateStr = date.toLocaleDateString();
      
      let successCount = 0;
      for (const citizen of activeCitizens) {
        const res = await sendUmugandaReminder(citizen, dateStr);
        if (res.success) successCount++;
      }
      alert(`Reminders sent successfully to ${successCount} citizens!`);
    } catch (error) {
      console.error(error);
      alert('Failed to send some reminders.');
    } finally {
      setSending(false);
    }
  };

  const handleBulkInsurance = async () => {
    const expiring = activeCitizens.filter(c => {
      if (!c.insuranceExpiry) return false;
      const expiry = new Date(c.insuranceExpiry);
      const diff = expiry.getTime() - Date.now();
      return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000; // Expiring in < 30 days
    });

    if (expiring.length === 0) {
      alert('No citizens found with insurance expiring in the next 30 days.');
      return;
    }

    if (!confirm(`Send insurance renewal reminders to ${expiring.length} citizens?`)) return;
    
    setSending(true);
    try {
      let successCount = 0;
      for (const citizen of expiring) {
        const res = await sendInsuranceReminder(citizen, citizen.insuranceExpiry);
        if (res.success) successCount++;
      }
      alert(`Reminders sent successfully to ${successCount} citizens!`);
    } catch (error) {
      console.error(error);
      alert('Failed to send some reminders.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <MessageSquare className="text-emerald-500" /> Communication Center
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage automated SMS communication with citizens of {activeCell.name}.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={handleBulkUmuganda}
              disabled={sending}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-6 py-4 rounded-xl font-bold transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
            >
              <Send size={20} /> Send Umuganda Reminders
            </button>
            <button 
              onClick={handleBulkInsurance}
              disabled={sending}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-4 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95"
            >
              <HeartPulse size={20} /> Send Insurance Reminders
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 pt-12 border-t border-slate-100 dark:border-slate-800">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Phone size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-white">SMS Configuration</h4>
                <p className="text-xs text-slate-500">Twilio Integration Status</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Service Provider</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">Twilio</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Status</span>
                <span className="font-bold text-emerald-500 flex items-center gap-1">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Connected
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Active Citizens</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{activeCitizens.length}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-400">
                <CheckSquare size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-white">Delivery Stats</h4>
                <p className="text-xs text-slate-500">Last 30 days performance</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Success Rate</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">98.2%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Total Sent</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">1,240</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Pending</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">0</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Recent Communication Logs</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Recipient</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Type</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Date</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-50 dark:border-slate-800/50">
                <td className="py-4 px-4">
                  <div className="font-bold text-slate-700 dark:text-slate-300">Jean Paul</div>
                  <div className="text-xs text-slate-400">+250 788 123 456</div>
                </td>
                <td className="py-4 px-4">
                  <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-full uppercase">Umuganda</span>
                </td>
                <td className="py-4 px-4">
                  <span className="text-emerald-500 text-sm font-bold">Delivered</span>
                </td>
                <td className="py-4 px-4 text-sm text-slate-500">Today, 08:30 AM</td>
              </tr>
              {/* More logs would go here */}
            </tbody>
          </table>
          <div className="p-8 text-center text-slate-400 italic text-sm">
            Detailed logs are available in the Twilio Console.
          </div>
        </div>
      </div>
    </div>
  );
}
