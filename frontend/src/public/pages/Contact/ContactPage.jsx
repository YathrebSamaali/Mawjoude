// src/public/pages/Contact/ContactPage.jsx
import React from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import Breadcrumb from '../../../shared/components/ui/Breadcrumb'
import Card from '../../../shared/components/ui/Card';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Textarea from '../../../shared/components/ui/Textarea';
import Badge from '../../../shared/components/ui/Badge';

export default function ContactPage() {
  return (
    <section className="pb-12 bg-gray-50">
      <div className="container">
        <Breadcrumb 
          items={[
            { label: 'Contact' }
          ]}
        />

        <Card className="p-8 md:p-12 mb-8 mt-4 shadow-lg">
          <Badge variant="primary" className="mb-4">
            Contactez-nous
          </Badge>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
            Nous sommes là pour vous aider avant, pendant et après votre commande.
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl">
            Que ce soit pour un produit, une livraison ou une question sur votre compte, notre équipe vous répond rapidement.
          </p>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="p-6 space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-50 text-primary flex items-center justify-center flex-shrink-0">
                <Mail size={18} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Email</h3>
                <p className="text-gray-600">support@shopvista.com</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-50 text-primary flex items-center justify-center flex-shrink-0">
                <Phone size={18} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Téléphone</h3>
                <p className="text-gray-600">+216 71 234 567</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-50 text-primary flex items-center justify-center flex-shrink-0">
                <MapPin size={18} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Adresse</h3>
                <p className="text-gray-600">12 rue de la Liberté, Tunis</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Nom complet</label>
                <Input type="text" placeholder="Votre nom" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Email</label>
                <Input type="email" placeholder="vous@example.com" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Message</label>
                <Textarea rows={5} placeholder="Décrivez votre demande..." />
              </div>
              <Button type="submit" variant="primary" size="lg" icon={<Send size={16} />}>
                Envoyer
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </section>
  );
}