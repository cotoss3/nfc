import { MetadataRoute } from 'next';
import { PRODUCTS } from '@/config/products';
import { INDUSTRIAS } from '@/lib/industrias';
import { POSTS, AUTORES } from '@/lib/blog';

const BASE_URL = 'https://startap.com.pa';

// Fechas estables reales (evita falsos cambios de lastmod en cada rastreo de Googlebot)
const LAST_SITE_UPDATE = new Date('2026-12-23T00:00:00Z');
const LAST_LEGAL_UPDATE = new Date('2026-10-19T00:00:00Z');

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: LAST_SITE_UPDATE, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE_URL}/catalogo`, lastModified: LAST_SITE_UPDATE, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${BASE_URL}/tarjetas-de-presentacion-digitales-panama`, lastModified: LAST_SITE_UPDATE, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${BASE_URL}/habladores-de-acrilico-panama`, lastModified: LAST_SITE_UPDATE, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${BASE_URL}/resenas-google`, lastModified: LAST_SITE_UPDATE, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${BASE_URL}/calculadora-resenas-google`, lastModified: LAST_SITE_UPDATE, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/corporativo`, lastModified: LAST_SITE_UPDATE, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/distribuidores`, lastModified: LAST_SITE_UPDATE, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/blog`, lastModified: LAST_SITE_UPDATE, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${BASE_URL}/envios`, lastModified: LAST_LEGAL_UPDATE, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/devoluciones`, lastModified: LAST_LEGAL_UPDATE, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE_URL}/terminos`, lastModified: LAST_LEGAL_UPDATE, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/privacidad`, lastModified: LAST_LEGAL_UPDATE, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const industriaRoutes: MetadataRoute.Sitemap = INDUSTRIAS.map((i) => ({
    url: `${BASE_URL}/resenas-google/${i.slug}`,
    lastModified: LAST_SITE_UPDATE,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  const productRoutes: MetadataRoute.Sitemap = PRODUCTS.map((p) => ({
    url: `${BASE_URL}/catalogo/${p.id}`,
    lastModified: LAST_SITE_UPDATE,
    changeFrequency: 'weekly' as const,
    priority: 0.95,
  }));

  const blogRoutes: MetadataRoute.Sitemap = POSTS.map((p) => ({
    url: `${BASE_URL}/blog/${p.slug}`,
    lastModified: new Date(p.actualizado),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const autorRoutes: MetadataRoute.Sitemap = Object.keys(AUTORES).map((slug) => ({
    url: `${BASE_URL}/autor/${slug}`,
    lastModified: LAST_SITE_UPDATE,
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }));

  return [...staticRoutes, ...industriaRoutes, ...blogRoutes, ...autorRoutes, ...productRoutes];
}
