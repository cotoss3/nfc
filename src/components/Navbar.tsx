'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, Menu, X, Shield, LayoutDashboard, MessageCircle } from 'lucide-react';
import { track } from '@/lib/fbpixel';
import { trackTikTok } from '@/lib/tiktokpixel';
import { getContextualWhatsApp } from '@/components/WhatsAppButton';

export default function Navbar() {
  const pathname = usePathname();
  const { getItemCount } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  if (pathname?.startsWith('/master-control')) {
    return null;
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  const isActive = (path: string) => pathname === path;
  const navbarWhatsappUrl = `https://wa.me/50764839004?text=${encodeURIComponent(
    getContextualWhatsApp(pathname || '/').message
  )}`;

  const navLinks = [
    { name: 'Inicio', href: '/' },
    { name: 'Catálogo', href: '/catalogo' },
    { name: 'Por Industria', href: '/resenas-google' },
    { name: 'Calculadora', href: '/calculadora-resenas-google' },
    { name: 'Distribuidores', href: '/distribuidores' },
    { name: 'Corporativo', href: '/corporativo' },
    { name: 'Blog', href: '/blog' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-brand-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Navigation */}
          <div className="flex items-center space-x-6 xl:space-x-10">
            <Link href="/" className="flex items-center flex-shrink-0">
              <img src="/logos/Logo.webp" alt="starTAP Panamá - Placas y Tarjetas NFC para Reseñas en Google Maps" width="160" height="40" className="h-8 sm:h-9 lg:h-10 w-auto object-contain" />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-4 xl:space-x-7">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs xl:text-[13px] font-medium tracking-wide uppercase transition-colors py-1 whitespace-nowrap ${
                    isActive(link.href)
                      ? 'text-brand-950 border-b-2 border-brand-950 font-bold'
                      : 'text-brand-500 hover:text-brand-950'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* WhatsApp Direct CTA */}
            <a
              data-wa-origen="menu_escritorio"
              href={navbarWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                track('Contact', { method: 'whatsapp_navbar', page: pathname || '/' });
                trackTikTok('Contact', { method: 'whatsapp_navbar', page: pathname || '/' });
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-extrabold uppercase tracking-wider transition-colors shadow-xs"
              aria-label="Escribir por WhatsApp a starTAP Panamá"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xs:inline sm:inline">WhatsApp</span>
            </a>
            {/* Activar / Gestionar TAP */}
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-200 bg-brand-50/60 hover:bg-brand-100 text-brand-800 hover:text-brand-950 text-xs font-bold uppercase tracking-wider transition-colors shadow-2xs"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-accent-500" />
              <span>Activar TAP</span>
            </Link>
            {/* Cart Button */}
            <Link
              href="/cart"
              className="relative p-2 rounded-lg text-brand-700 hover:text-brand-950 hover:bg-brand-100 transition-colors flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-accent-500"
              aria-label={
                mounted && getItemCount() > 0
                  ? `Ver carrito, ${getItemCount()} ${getItemCount() === 1 ? 'producto' : 'productos'}`
                  : 'Ver carrito de compras'
              }
            >
              {/* SVG de Carrito visible, con viewBox estándar y dimensiones fijas para SSR */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 min-w-[20px] min-h-[20px] text-brand-800 shrink-0"
                aria-hidden="true"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span className="sr-only">
                {mounted && getItemCount() > 0
                  ? `Carrito con ${getItemCount()} productos`
                  : 'Carrito de compras'}
              </span>
              {mounted && getItemCount() > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 flex items-center justify-center rounded-full bg-accent-500 text-[11px] font-black text-white ring-2 ring-white shadow-sm"
                >
                  {getItemCount() > 99 ? '99+' : getItemCount()}
                </span>
              )}
            </Link>

            {/* Mobile hamburger */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-1 text-brand-700 hover:text-brand-950 focus:outline-none"
              aria-label="Abrir menú"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="lg:hidden bg-white border-b border-brand-200 px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={`block px-3 py-2.5 rounded text-sm font-medium tracking-wide uppercase transition-colors ${
                isActive(link.href)
                  ? 'bg-brand-100 text-brand-950 font-bold'
                  : 'text-brand-600 hover:bg-brand-50 hover:text-brand-950'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-brand-100 mt-2 space-y-2">
            <a
              data-wa-origen="menu_movil"
              href={navbarWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setIsOpen(false);
                track('Contact', { method: 'whatsapp_navbar_mobile', page: pathname || '/' });
                trackTikTok('Contact', { method: 'whatsapp_navbar_mobile', page: pathname || '/' });
              }}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-extrabold tracking-wide uppercase text-white bg-[#25D366] hover:bg-[#20bd5a] transition-colors shadow-xs"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Escribir por WhatsApp</span>
            </a>
            <Link
              href="/dashboard"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-bold tracking-wide uppercase text-accent-600 bg-accent-50/70 hover:bg-accent-100 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 text-accent-500" />
              <span>Activar / Mi TAP</span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
