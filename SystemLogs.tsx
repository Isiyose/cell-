import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebase';
import { useLanguage } from '../context/LanguageContext';
import { useCell } from '../context/CellContext';

export function SystemLogs() {
  const { t } = useLanguage();
  const { activeCell } = useCell();
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(activeCell.db, 'logs'), orderBy('timestamp', 'desc'), limit(50));
    const unsub = onSnapshot(q, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'logs');
    });
    return () => unsub();
  }, [activeCell.db]);

  return (
    <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm animate-in fade-in">
      <h2 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight mb-8">{t('sl_t')}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
              <th className="p-5 rounded-tl-xl">{t('t_tim')}</th>
              <th className="p-5">{t('t_usr')}</th>
              <th className="p-5">{t('t_act')}</th>
              <th className="p-5 rounded-tr-xl">{t('t_dtl')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {logs.map(l => (
              <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <td className="p-5 text-slate-500 dark:text-slate-400 text-sm font-mono">{new Date(l.timestamp).toLocaleString()}</td>
                <td className="p-5 font-bold text-slate-800 dark:text-slate-200">{l.user}</td>
                <td className="p-5 text-blue-600 dark:text-blue-400 font-medium">
                  <span className="bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-lg">{l.action}</span>
                </td>
                <td className="p-5 text-slate-600 dark:text-slate-400">{l.details}</td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr><td colSpan={4} className="p-12 text-center text-slate-500 dark:text-slate-400">{t('sl_nl')}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
