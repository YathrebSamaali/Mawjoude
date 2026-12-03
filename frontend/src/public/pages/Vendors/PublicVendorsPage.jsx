// src/public/pages/Vendors/PublicVendorsPage.jsx
import React, { useEffect, useState } from 'react';
import { Store, MapPin, CheckCircle2 } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import realApiService from '../../../services/realApiService';

export default function PublicVendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    realApiService
      .getVendors()
      .then((res) => setVendors(Array.isArray(res) ? res : []))
      .catch(() => setVendors([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Nos Vendeurs Partenaires</h1>
          <p className="text-sm text-slate-500 mt-1">Découvrez les boutiques vérifiées de la plateforme Mawjoud</p>
        </div>

        {loading ? (
          <div className="loading-container"><div className="loading-spinner" /><p>Chargement des vendeurs...</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vendors.map((v) => (
              <div key={v.id} className="bg-white rounded-xl border border-slate-200 p-6 space-y-3 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary flex items-center justify-center font-bold">
                      <Store size={22} />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 flex items-center gap-1.5">
                        {v.businessName || v.shopName}
                        {v.isVerified && <CheckCircle2 size={15} className="text-green-500" />}
                      </h2>
                      <span className="text-xs text-slate-500">{v.mainCategory}</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2">{v.description}</p>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={13} /> {v.city || 'Tunis'}, {v.country || 'Tunisie'}
                  </span>
                  <span className="font-semibold text-slate-700">{v.totalSales || 0} ventes</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
