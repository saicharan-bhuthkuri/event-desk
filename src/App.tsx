import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { FeaturesBento } from './components/FeaturesBento';
import { WhyEventDesk } from './components/WhyEventDesk';
import { StageRibbon } from './components/StageRibbon';
import { CallToAction } from './components/CallToAction';
import { Footer } from './components/Footer';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { CircularsPage } from './pages/CircularsPage';
import { VerifyPage } from './pages/VerifyPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { SolutionsPage } from './pages/SolutionsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { LiveDeskPage } from './pages/LiveDeskPage';
import { WorkflowPage } from './pages/WorkflowPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { GalleryPage } from './pages/GalleryPage';
import { PartnersPage } from './pages/PartnersPage';
import { AboutPage } from './pages/AboutPage';
import { FaqPage } from './pages/FaqPage';
import { ContactPage } from './pages/ContactPage';
import { GetStartedPage } from './pages/GetStartedPage';
import { LegalPage } from './pages/LegalPage';
import {
  INITIAL_CIRCULARS,
  INITIAL_CREDENTIALS,
  INITIAL_EVENTS,
  type CircularItem,
  type DemoUser,
  type EventItem,
  type VerifiedCredential,
} from './data/platformData';
import {
  parseRouteFromHash,
  routeToHash,
  type PageRoute,
  type ParsedRoute,
} from './routes';

export default function App() {
  const [parsed, setParsed] = useState<ParsedRoute>(() => parseRouteFromHash());
  const [user, setUser] = useState<DemoUser | null>(null);
  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);
  const [circulars, setCirculars] = useState<CircularItem[]>(INITIAL_CIRCULARS);
  const [credentials, setCredentials] =
    useState<VerifiedCredential[]>(INITIAL_CREDENTIALS);
  const [registeredSlugs, setRegisteredSlugs] = useState<string[]>([
    'live-desk-operations-bootcamp',
  ]);

  const navigate = useCallback((next: PageRoute, param?: string) => {
    const hash = routeToHash(next, param);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setParsed({ route: next, param });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setParsed(parseRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleLogin = (loggedUser: DemoUser) => {
    setUser(loggedUser);
    navigate(loggedUser.role === 'admin' ? 'admin' : 'dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    navigate('home');
  };

  const handleRegisterEvent = (slug: string) => {
    setRegisteredSlugs((prev) =>
      prev.includes(slug) ? prev : [...prev, slug]
    );
  };

  const renderPage = () => {
    switch (parsed.route) {
      case 'events':
        return (
          <EventsPage
            events={events}
            onSelectEvent={(slug) => navigate('event-detail', slug)}
          />
        );
      case 'event-detail': {
        const found = events.find((e) => e.slug === parsed.param) ?? events[0];
        return (
          <EventDetailPage
            event={found}
            isRegistered={registeredSlugs.includes(found.slug)}
            onRegister={handleRegisterEvent}
            onBack={() => navigate('events')}
          />
        );
      }
      case 'circulars':
        return <CircularsPage circulars={circulars} />;
      case 'verify':
        return <VerifyPage credentials={credentials} />;
      case 'features':
        return <FeaturesPage onNavigate={navigate} />;
      case 'solutions':
        return <SolutionsPage onNavigate={navigate} />;
      case 'templates':
        return <TemplatesPage onNavigate={navigate} />;
      case 'resources':
        return <ResourcesPage onNavigate={navigate} />;
      case 'live-desk':
        return <LiveDeskPage />;
      case 'workflow':
        return <WorkflowPage onNavigate={navigate} />;
      case 'login':
        return <LoginPage onLogin={handleLogin} />;
      case 'dashboard':
        if (!user) return <LoginPage onLogin={handleLogin} />;
        return (
          <DashboardPage
            user={user}
            events={events}
            registeredSlugs={registeredSlugs}
            credentials={credentials}
            onNavigate={navigate}
            onLogout={handleLogout}
          />
        );
      case 'admin':
        if (!user || user.role !== 'admin') {
          return <LoginPage onLogin={handleLogin} />;
        }
        return (
          <AdminPage
            user={user}
            events={events}
            circulars={circulars}
            credentials={credentials}
            onCreateEvent={(ev) => setEvents((prev) => [ev, ...prev])}
            onPublishCircular={(cir) => setCirculars((prev) => [cir, ...prev])}
            onIssueCredential={(cred) =>
              setCredentials((prev) => [cred, ...prev])
            }
            onLogout={handleLogout}
          />
        );
      case 'gallery':
        return <GalleryPage onNavigate={navigate} />;
      case 'partners':
        return <PartnersPage onNavigate={navigate} />;
      case 'about':
        return <AboutPage onNavigate={navigate} />;
      case 'faq':
        return <FaqPage onNavigate={navigate} />;
      case 'contact':
        return <ContactPage />;
      case 'get-started':
        return <GetStartedPage onNavigate={navigate} />;
      case 'privacy':
      case 'terms':
      case 'refund-policy':
        return <LegalPage active={parsed.route} onNavigate={navigate} />;
      case 'home':
      default:
        return (
          <>
            <Hero
              onOpenContact={() => navigate('events')}
              onExploreFeatures={() => navigate('features')}
            />
            <FeaturesBento />
            <WhyEventDesk />
            <StageRibbon />
            <CallToAction onGetStarted={() => navigate('get-started')} />
          </>
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-brand-bg text-brand-body">
      <Navbar
        activeRoute={parsed.route}
        user={user}
        onNavigate={navigate}
        onLogout={handleLogout}
      />
      <main
        key={`${parsed.route}-${parsed.param ?? ''}`}
        className="animate-fade-in-up flex-1"
      >
        {renderPage()}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}
