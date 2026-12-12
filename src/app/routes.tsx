import { createBrowserRouter } from 'react-router';
import { lazy } from 'react';
import { Root } from './layouts/Root';
import { RouteErrorBoundary } from './components/RouteErrorBoundary';
import { HomePage } from './pages/HomePage';

// Lazy load public pages
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })),
);
const DppPricingPage = lazy(() =>
  import('./pages/DppPricingPage').then((m) => ({ default: m.DppPricingPage })),
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })),
);
const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })),
);
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const ArticlesPage = lazy(() =>
  import('./pages/ArticlesPage').then((m) => ({ default: m.ArticlesPage })),
);
const CareerPage = lazy(() =>
  import('./pages/CareerPage').then((m) => ({ default: m.CareerPage })),
);
const OurWorksPage = lazy(() =>
  import('./pages/OurWorksPage').then((m) => ({ default: m.OurWorksPage })),
);
const CompanyProfilePage = lazy(() =>
  import('./pages/CompanyProfilePage').then((m) => ({ default: m.CompanyProfilePage })),
);
const OnboardingPage = lazy(() =>
  import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() => import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

// Lazy load admin pages and layout
const AdminRoot = lazy(() =>
  import('./layouts/admin/AdminRoot').then((m) => ({ default: m.AdminRoot })),
);
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })),
);
const AdminLogin = lazy(() =>
  import('./pages/admin/AdminLogin').then((m) => ({ default: m.AdminLogin })),
);
const AdminPages = lazy(() =>
  import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminPages })),
);
const AdminPageEditor = lazy(() =>
  import('./pages/admin/AdminPageEditor').then((m) => ({ default: m.AdminPageEditor })),
);
const AdminSEO = lazy(() =>
  import('./pages/admin/AdminSEO').then((m) => ({ default: m.AdminSEO })),
);
const AdminMedia = lazy(() =>
  import('./pages/admin/AdminMedia').then((m) => ({ default: m.AdminMedia })),
);
const AdminProducts = lazy(() =>
  import('./pages/admin/AdminProducts').then((m) => ({ default: m.AdminProducts })),
);
const AdminInquiries = lazy(() =>
  import('./pages/admin/AdminInquiries').then((m) => ({ default: m.AdminInquiries })),
);
const AdminSettings = lazy(() =>
  import('./pages/admin/AdminSettings').then((m) => ({ default: m.AdminSettings })),
);
const AdminFooter = lazy(() =>
  import('./pages/admin/AdminSettings').then((m) => ({ default: m.AdminFooter })),
);
const AdminSecurity = lazy(() =>
  import('./pages/admin/AdminSecurity').then((m) => ({ default: m.AdminSecurity })),
);
const AdminNavigation = lazy(() =>
  import('./pages/admin/AdminNavigation').then((m) => ({ default: m.AdminNavigation })),
);
const AdminAnalytics = lazy(() =>
  import('./pages/admin/AdminAnalytics').then((m) => ({ default: m.AdminAnalytics })),
);
const AdminServices = lazy(() =>
  import('./pages/admin/AdminServices').then((m) => ({ default: m.AdminServices })),
);
const AdminServiceEditor = lazy(() =>
  import('./pages/admin/AdminServiceEditor').then((m) => ({ default: m.AdminServiceEditor })),
);
const AdminTechStack = lazy(() =>
  import('./pages/admin/AdminTechStack').then((m) => ({ default: m.AdminTechStack })),
);
const AdminWorks = lazy(() =>
  import('./pages/admin/AdminWorks').then((m) => ({ default: m.AdminWorks })),
);
const AdminWorkEditor = lazy(() =>
  import('./pages/admin/AdminWorkEditor').then((m) => ({ default: m.AdminWorkEditor })),
);
const AdminArticles = lazy(() =>
  import('./pages/admin/AdminArticles').then((m) => ({ default: m.AdminArticles })),
);
const AdminArticleEditor = lazy(() =>
  import('./pages/admin/AdminArticleEditor').then((m) => ({ default: m.AdminArticleEditor })),
);
const AdminCareers = lazy(() =>
  import('./pages/admin/AdminCareers').then((m) => ({ default: m.AdminCareers })),
);
const AdminCareerEditor = lazy(() =>
  import('./pages/admin/AdminCareerEditor').then((m) => ({ default: m.AdminCareerEditor })),
);
const AdminComments = lazy(() =>
  import('./pages/admin/AdminComments').then((m) => ({ default: m.AdminComments })),
);
const AdminCategories = lazy(() =>
  import('./pages/admin/AdminCategories').then((m) => ({ default: m.AdminCategories })),
);
const AdminTestimonials = lazy(() =>
  import('./pages/admin/AdminTestimonials').then((m) => ({ default: m.AdminTestimonials })),
);
const AdminPartners = lazy(() =>
  import('./pages/admin/AdminPartners').then((m) => ({ default: m.AdminPartners })),
);
const AdminClients = lazy(() =>
  import('./pages/admin/AdminClients').then((m) => ({ default: m.AdminClients })),
);
const AdminCountries = lazy(() =>
  import('./pages/admin/AdminCountries').then((m) => ({ default: m.AdminCountries })),
);

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, Component: HomePage },
      { path: 'home', Component: HomePage },
      { path: 'services', Component: ServicesPage },
      { path: 'services/dpp/pricing', Component: DppPricingPage },
      { path: 'services/:slug', Component: ServiceDetailPage },
      { path: 'products', Component: ProductsPage },
      { path: 'about', Component: AboutPage },
      { path: 'contact', Component: ContactPage },
      { path: 'articles', Component: ArticlesPage },
      { path: 'articles/:slug', Component: ArticlesPage },
      { path: 'career', Component: CareerPage },
      { path: 'works', Component: OurWorksPage },
      { path: 'works/:slug', Component: OurWorksPage },
      { path: 'profile', Component: CompanyProfilePage },
      { path: 'brief', Component: OnboardingPage },
      { path: 'privacy', Component: PrivacyPage },
      { path: 'terms', Component: TermsPage },
    ],
  },
  {
    path: '/bossman',
    Component: AdminRoot,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, Component: AdminDashboard },
      { path: 'login', Component: AdminLogin },
      { path: 'pages', Component: AdminPages },
      { path: 'pages/new', Component: AdminPageEditor },
      { path: 'pages/edit/:id', Component: AdminPageEditor },
      { path: 'navigation', Component: AdminNavigation },
      { path: 'media', Component: AdminMedia },
      { path: 'products', Component: AdminProducts },
      { path: 'inquiries', Component: AdminInquiries },
      { path: 'analytics', Component: AdminAnalytics },
      { path: 'settings', Component: AdminSettings },
      { path: 'footer', Component: AdminFooter },
      { path: 'security', Component: AdminSecurity },
      { path: 'seo', Component: AdminSEO },
      { path: 'services', Component: AdminServices },
      { path: 'services/:id', Component: AdminServiceEditor },
      { path: 'tech-stack', Component: AdminTechStack },
      { path: 'works', Component: AdminWorks },
      { path: 'works/:id', Component: AdminWorkEditor },
      { path: 'articles', Component: AdminArticles },
      { path: 'articles/:id', Component: AdminArticleEditor },
      { path: 'career', Component: AdminCareers },
      { path: 'career/:id', Component: AdminCareerEditor },
      { path: 'comments', Component: AdminComments },
      { path: 'categories', Component: AdminCategories },
      { path: 'testimonials', Component: AdminTestimonials },
      { path: 'partners', Component: AdminPartners },
      { path: 'clients', Component: AdminClients },
      { path: 'countries', Component: AdminCountries },
    ],
  },
  {
    path: '*',
    Component: NotFoundPage,
  },
]);
