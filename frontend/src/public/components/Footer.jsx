// src/public/components/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, Phone, Mail, MapPin, Diamond } from 'lucide-react';
import Badge from '../../shared/components/ui/Badge';

export default function Footer() {
  return (
    <footer className="bg-gradient-footer text-white py-12 md:py-16 mt-auto">
      <div className="container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4 text-white hover:text-primary transition-colors">
              <img 
                src="/assets/images/logo.png" 
                alt="Mawjoud Logo" 
                className="w-150 h-20 object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed mb-4 text-gray-400">
              La destination shopping premium pour des produits d'exception au meilleur prix.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-white/20 transition-colors" aria-label="Facebook">
                <Facebook size={18} />
              </a>
              <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-white/20 transition-colors" aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-white/20 transition-colors" aria-label="Twitter">
                <Twitter size={18} />
              </a>
              <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-white/20 transition-colors" aria-label="YouTube">
                <Youtube size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Liens rapides</h4>
            <ul className="flex flex-col gap-2 list-none p-0 m-0">
              <li><Link to="/products" className="text-sm text-gray-400 hover:text-white transition-colors">Produits</Link></li>
              <li><Link to="/promotions" className="text-sm text-gray-400 hover:text-white transition-colors">Promotions</Link></li>
              <li><Link to="/categories" className="text-sm text-gray-400 hover:text-white transition-colors">Catégories</Link></li>
              <li><Link to="/about" className="text-sm text-gray-400 hover:text-white transition-colors">À propos</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Service client</h4>
            <ul className="flex flex-col gap-2 list-none p-0 m-0">
              <li><Link to="/contact" className="text-sm text-gray-400 hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="/faq" className="text-sm text-gray-400 hover:text-white transition-colors">FAQ</Link></li>
              <li><Link to="/returns" className="text-sm text-gray-400 hover:text-white transition-colors">Retours</Link></li>
              <li><Link to="/delivery" className="text-sm text-gray-400 hover:text-white transition-colors">Livraison</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Contactez-nous</h4>
            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <Phone size={18} className="text-primary" />
                <span>+216 71 234 567</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={18} className="text-primary" />
                <span>contact@shopvista.com</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-primary" />
                <span>Tunis, Tunisie</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <Badge variant="secondary" size="sm" className="bg-white/10 text-white border-0">VISA</Badge>
              <Badge variant="secondary" size="sm" className="bg-white/10 text-white border-0">Mastercard</Badge>
              <Badge variant="secondary" size="sm" className="bg-white/10 text-white border-0">PayPal</Badge>
              <Badge variant="secondary" size="sm" className="bg-white/10 text-white border-0">Apple Pay</Badge>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-6 border-t border-white/10">
          <p className="text-sm m-0 text-gray-400">© 2026 Mawjoud. Tous droits réservés. Design avec ❤️</p>
          <div className="flex gap-4">
            <Link to="/legal" className="text-sm text-gray-400 hover:text-white transition-colors">Mentions légales</Link>
            <Link to="/privacy" className="text-sm text-gray-400 hover:text-white transition-colors">Confidentialité</Link>
            <Link to="/cookies" className="text-sm text-gray-400 hover:text-white transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}