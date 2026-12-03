// src/shared/components/CartIcon.jsx
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import './CartIcon.css';

export default function CartIcon({ asLink = true }) {
  const { count } = useCart();
  const [animateBadge, setAnimateBadge] = useState(false);
  const previousCount = useRef(count);

  useEffect(() => {
    if (count > previousCount.current) {
      setAnimateBadge(true);
      const animationTimer = window.setTimeout(() => setAnimateBadge(false), 500);
      previousCount.current = count;

      return () => window.clearTimeout(animationTimer);
    }

    previousCount.current = count;
  }, [count]);

  const iconContent = (
    <div className="relative flex h-8 w-8 shrink-0 items-center justify-center">
      <ShoppingCart
        size={23}
        strokeWidth={1.8}
        className="text-gray-600 transition-all duration-300 group-hover:scale-110 group-hover:text-primary"
      />
      {count > 0 && (
        <span
          className="cart-badge"
          aria-hidden="true"
        >
          {count}
        </span>
      )}
    </div>
  );

  if (!asLink) {
    return iconContent;
  }

  return (
    <Link
      to="/cart"
      className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl p-1 transition-all duration-300 hover:bg-gray-100"
      aria-label="Panier"
    >
      {iconContent}
    </Link>
  );
}