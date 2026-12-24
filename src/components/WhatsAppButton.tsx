'use client';

import { usePathname } from 'next/navigation';
import { getProductById } from '@/config/products';
import { track } from '@/lib/fbpixel';
import { trackTikTok } from '@/lib/tiktokpixel';

const WHATSAPP_NUMBER = '50764839004';

function getProductCopy(slug: string): { message: string; label: string } {
  const product = getProductById(slug);
  if (product) {
    const price = `$${product.price.toFixed(2)} USD`;
    if (product.isPack) {
      return {
        message: `Hola starTAP Panamá, estoy viendo el ${product.name} (${price}, envío gratis) y quiero pedirlo o consultar por WhatsApp.`,
        label: '¿Pedir este Pack por WhatsApp?',
      };
    }
    if (product.category === 'plates') {
      return {
        message: `Hola starTAP Panamá, estoy viendo la ${product.name} (${price}) y quiero pedirla o consultar sobre envío y logo personalizado.`,
        label: '¿Pedir esta Placa por WhatsApp?',
      };
    }
    if (product.category === 'stands') {
      return {
        message: `Hola starTAP Panamá, estoy viendo el ${product.name} (${price}) y quiero pedirlo o consultar sobre envío y logo personalizado.`,
        label: '¿Pedir este Stand por WhatsApp?',
      };
    }
    if (product.category === 'cards') {
      return {
        message: `Hola starTAP Panamá, estoy viendo la ${product.name} (${price}) y quiero pedirla o consultar sobre envío y personalización.`,
        label: '¿Pedir esta Tarjeta por WhatsApp?',
      };
    }
    return {
      message: `Hola starTAP Panamá, estoy viendo ${product.name} (${price}) y quiero pedirlo o consultar por WhatsApp.`,
      label: '¿Pedir este producto por WhatsApp?',
    };
  }
  return {
    message: 'Hola starTAP Panamá, estoy viendo un producto en el catálogo y quiero cotizarlo o pedirlo por WhatsApp.',
    label: '¿Quieres pedirlo por WhatsApp?',
  };
}

export function getContextualWhatsApp(pathname: string): { message: string; label: string } {
  if (pathname.startsWith('/catalogo/')) {
    const slug = pathname.replace('/catalogo/', '').split('/')[0];
    return getProductCopy(slug);
  }
  if (pathname.startsWith('/checkout')) {
    return {
      message: 'Hola starTAP Panamá, estoy en el checkout y necesito ayuda para completar mi pedido.',
      label: '¿Ayuda con tu pago?',
    };
  }
  if (pathname.startsWith('/cart')) {
    return {
      message: 'Hola starTAP Panamá, tengo una consulta sobre los productos en mi carrito.',
      label: '¿Dudas con tu carrito?',
    };
  }
  if (pathname.startsWith('/catalogo')) {
    return {
      message: 'Hola starTAP Panamá, estoy viendo el catálogo y me gustaría asesoría para elegir entre placa, stand o tarjeta NFC.',
      label: '¿Te ayudo a elegir?',
    };
  }
  if (pathname.startsWith('/calculadora-resenas-google')) {
    return {
      message: 'Hola starTAP Panamá, estoy usando la Calculadora de Reseñas de Google y quiero asesoría para subir mi puntuación.',
      label: 'Enviar mi meta por WhatsApp',
    };
  }
  if (pathname.startsWith('/habladores-de-acrilico-panama')) {
    return {
      message: 'Hola starTAP Panamá, quiero cotizar habladores de mesa (PVC) o placas de acrílico con NFC y código QR para mi negocio.',
      label: 'Cotizar Habladores por WhatsApp',
    };
  }
  if (pathname.startsWith('/tarjetas-de-presentacion-digitales-panama')) {
    return {
      message: 'Hola starTAP Panamá, me interesan las tarjetas de presentación digitales NFC para mi negocio o equipo.',
      label: 'Cotizar Tarjeta Digital NFC',
    };
  }
  if (pathname.startsWith('/corporativo')) {
    return {
      message: 'Hola starTAP Panamá, quiero cotizar placas, stands o tarjetas NFC corporativas con logo para mi empresa.',
      label: 'Cotizar para empresas',
    };
  }
  if (pathname.startsWith('/distribuidores')) {
    return {
      message: 'Hola starTAP Panamá, me interesa información sobre el programa de distribuidores mayoristas.',
      label: 'Hablar sobre distribución',
    };
  }
  if (pathname.startsWith('/blog')) {
    return {
      message: 'Hola starTAP Panamá, leí un artículo en su blog y quiero información sobre placas, stands y tarjetas NFC para mi negocio.',
      label: '¿Te asesoramos por WhatsApp?',
    };
  }
  if (pathname.startsWith('/resenas-google')) {
    return {
      message: 'Hola starTAP Panamá, quiero aumentar las reseñas en Google Maps de mi negocio con placas o stands NFC.',
      label: 'Cotizar para mi negocio',
    };
  }
  return {
    message: 'Hola starTAP Panamá, estoy en la web y quiero información para pedir placas, stands o tarjetas NFC para mi negocio.',
    label: '¿Necesitas ayuda? Escríbenos',
  };
}

export default function WhatsAppButton() {
  const pathname = usePathname() || '';

  // Excluir únicamente áreas internas/administrativas y redirecciones NFC
  const isExcluded =
    pathname.startsWith('/master-control') ||
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/r/');

  if (isExcluded) {
    return null;
  }

  const { message, label } = getContextualWhatsApp(pathname);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  const handleClick = () => {
    track('Contact', { method: 'whatsapp_floating_button', page: pathname });
    trackTikTok('Contact', { method: 'whatsapp_floating_button', page: pathname });
  };

  return (
    <aside
      aria-label="Atención por WhatsApp"
      className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 flex items-center group"
    >
      {/* Tooltip / Píldora de ayuda en pantallas medianas y grandes */}
      <a
        data-wa-origen="flotante_texto"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className="hidden md:flex items-center mr-3 px-3.5 py-2 bg-white/95 backdrop-blur-sm text-slate-800 text-xs font-bold rounded-full shadow-lg border border-emerald-200 hover:border-emerald-400 hover:text-emerald-700 transition-all duration-200"
      >
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />
        {label}
      </a>

      {/* Botón flotante principal de WhatsApp */}
      <a
        data-wa-origen="flotante_icono"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        aria-label="Solicitar ayuda por WhatsApp al 6483-9004"
        className="relative flex items-center justify-center w-14 h-14 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full shadow-xl shadow-emerald-600/30 transition-transform duration-200 hover:scale-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-emerald-400/50"
      >
        {/* Anillo de pulso sutil */}
        <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-30 animate-ping pointer-events-none" />

        {/* SVG Oficial de WhatsApp */}
        <svg
          className="w-7 h-7 fill-current relative z-10"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
        </svg>
      </a>
    </aside>
  );
}
