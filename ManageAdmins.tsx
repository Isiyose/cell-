import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCell } from '../context/CellContext';

export function ManageAdmins() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { activeCell } = useCell();
  const [admins, setAdmins] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '', role: 'admin' });

  useEffect(() => {
    const unsub = onSnapshot(collection(activeCell.db, 'admins'), (snapshot) => {
      setAdmins(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'admins');
    });
    return () => unsub();
  }, [activeCell.db]);

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$";
    let pass = "";
    for(let i=0; i<12; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
    setFormData({ ...formData, password: pass });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(activeCell.db, 'admins'), {
        ...formData,
        status: 'active',
        createdAt: new Date().toLocaleDateString()
      });
      setShowForm(false);
      setFormData({ username: '', password: '', role: 'admin' });
    } catch (error: any) {
      handleFirestoreError(error, OperationType.CREATE, 'admins');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Revoke access for this admin?')) {
      const path = `admins/${id}`;
      try {
        await deleteDoc(doc(activeCell.db, 'admins', id));
        alert('Admin access revoked successfully!');
      } catch (error: any) {
        handleFirestoreError(error, OperationType.DELETE, path);
        alert('Failed to revoke admin access: ' + error.message);
      }
    }
  };

  return (
    <div className="animate-in fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">{t('ma_t')}</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{t('ma_s')}</p>
        </div>
        <button 
          onClick={() => { setShowForm(!showForm); generatePassword(); }} 
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-600/20 transition-all active:scale-95"
        >
          {showForm ? t('btn_cnl') : `➕ ${t('btn_ad_ad')}`}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl mb-10 max-w-md animate-in slide-in-from-top-4">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">{t('ma_nc')}</h3>
          <div className="mb-5">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('lbl_usr')}</label>
            <input required type="text" className="w-full p-4 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 dark:bg-slate-900/50 dark:text-white" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
          </div>
          <div className="mb-5">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('lbl_rol')}</label>
            <select className="w-full p-4 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 dark:bg-slate-900/50 dark:text-white" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
              <option value="admin">{t('opt_adm')}</option>
              <option value="viewer">{t('opt_vw')}</option>
            </select>
          </div>
          <div className="mb-8">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('lbl_pass')}</label>
            <div className="flex gap-3">
              <input required readOnly type="text" className="w-full p-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 font-mono" value={formData.password} />
              <button type="button" onClick={generatePassword} className="bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 px-5 rounded-xl font-bold text-slate-700 dark:text-slate-300 transition-colors text-xl">🎲</button>
            </div>
          </div>
          <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-4 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/30">
            {t('btn_cr_ad')}
          </button>
        </form>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                <th className="p-5">{t('t_usr')}</th>
                <th className="p-5">{t('t_rol')}</th>
                <th className="p-5">{t('t_sts')}</th>
                <th className="p-5">{t('t_cat')}</th>
                <th className="p-5">{t('t_act')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {admins.map(a => (
                <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="p-5 font-bold text-slate-800 dark:text-slate-200">{a.username}</td>
                  <td className="p-5">
                    <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-3 py-1.5 rounded-full text-xs font-bold capitalize tracking-wide">
                      {a.role}
                    </span>
                  </td>
                  <td className="p-5">
                    <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-3 py-1.5 rounded-full text-xs font-bold capitalize tracking-wide">
                      {a.status}
                    </span>
                  </td>
                  <td className="p-5 text-slate-500 dark:text-slate-400 text-sm">{a.createdAt}</td>
                  <td className="p-5">
                    {user?.username !== a.username && (
                      <button onClick={() => handleDelete(a.id)} className="text-rose-500 dark:text-rose-400 font-bold text-sm hover:text-rose-700 dark:hover:text-rose-300 hover:underline transition-colors">
                        {t('btn_rmv')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
