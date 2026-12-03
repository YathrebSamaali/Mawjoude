import React from 'react';
import PublicLayout from '../../components/PublicLayout';

export default function AboutPage() {
  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <h1 className="text-3xl font-bold text-slate-900">À propos de Mawjoud</h1>
        <p className="text-slate-600 leading-relaxed">
          Mawjoud est une marketplace multi-vendeurs conçue pour connecter les commerçants locaux et les acheteurs grâce à une recherche sémantique intelligente et des recommandations personnalisées.
        </p>
        <div className="grid sm:grid-cols-3 gap-6 pt-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-2">Vendeurs vérifiés</h3>
            <p className="text-sm text-slate-600">Chaque boutique est validée par notre équipe avant publication.</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-2">Recommandations IA</h3>
            <p className="text-sm text-slate-600">Des suggestions adaptées à vos préférences et recherches.</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-2">Support dédié</h3>
            <p className="text-sm text-slate-600">Suivi des livraisons et gestion transparente des retours.</p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
