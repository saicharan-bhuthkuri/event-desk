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
import { EventRegistrationPage } from './pages/EventRegistrationPage';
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
  type CircularItem,
  type DemoUser,
  type EventItem,
  type VerifiedCredential,
} from './data/platformData';
import {
  createEventApi,
  deleteEventApi,
  fetchCircularsApi,
  fetchCredentialsApi,
  fetchEventsApi,
  fetchMeApi,
  getStoredToken,
  logoutApi,
  setStoredToken,
  toDemoUser,
  updateEventApi,
} from './lib/api';
import {
  parseRouteFromHash,
  routeToHash,
  type PageRoute,
  type ParsedRoute,
} from './routes';

export default function App() {
  const [parsed, setParsed] = useState<ParsedRoute>(() => parseRouteFromHash());
  const [user, setUser] = useState<DemoUser | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState('');
  const [circulars, setCirculars] = useState<CircularItem[]>([]);
  const [credentials, setCredentials] = useState<VerifiedCredential[]>([]);
  const [registeredSlugs, setRegisteredSlugs] = useState<string[]>([]);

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

  const refreshEvents = useCallback(async () => {
    setEventsLoading(true);
    setEventsError('');
    try {
      const apiEvents = await fetchEventsApi();
      setEvents(apiEvents);
    } catch (err) {
      setEventsError(
        err instanceof Error ? err.message : 'Unable to load events from database.'
      );
    } finally {
      setEventsLoading(false);
    }
  }, []);

  // Hydrate auth session, events, circulars, and credentials dynamically from Turso API
  useEffect(() => {
    void refreshEvents();

    void fetchCircularsApi()
      .then((apiCirculars) => setCirculars(apiCirculars))
      .catch(() => setCirculars([]));

    if (getStoredToken()) {
      void fetchMeApi()
        .then(({ user: me }) => {
          setUser(toDemoUser(me));
          if (me.role === 'admin' || me.role === 'developer') {
            void fetchCredentialsApi()
              .then((apiCreds) => setCredentials(apiCreds))
              .catch(() => {});
          }
        })
        .catch(() => {
          setStoredToken(null);
        });
    }
  }, [refreshEvents]);

  const handleLogin = (loggedUser: DemoUser) => {
    setUser(loggedUser);
    if (loggedUser.role === 'admin' || loggedUser.role === 'developer') {
      void fetchCredentialsApi()
        .then((apiCreds) => setCredentials(apiCreds))
        .catch(() => {});
    }
    navigate(loggedUser.role === 'participant' ? 'dashboard' : 'admin');
  };

  const handleLogout = () => {
    void logoutApi().catch(() => {});
    setStoredToken(null);
    setUser(null);
    navigate('home');
  };

  const handleCreateEvent = async (ev: EventItem): Promise<void> => {
    await createEventApi(ev);
    await refreshEvents();
  };

  const handleUpdateEvent = async (slug: string, ev: EventItem): Promise<void> => {
    await updateEventApi(slug, ev);
    await refreshEvents();
  };

  const handleDeleteEvent = async (slug: string): Promise<void> => {
    await deleteEventApi(slug);
    await refreshEvents();
  };

  // Standalone full-screen portals (no public Navbar or Footer)
  if (
    parsed.route === 'admin' &&
    (user?.role === 'admin' || user?.role === 'developer')
  ) {
    return (
      <AdminPage
        user={user}
        events={events}
        onCreateEvent={handleCreateEvent}
        onUpdateEvent={handleUpdateEvent}
        onDeleteEvent={handleDeleteEvent}
        onNavigate={navigate}
        onLogout={handleLogout}
      />
    );
  }

  if (parsed.route === 'dashboard' && user) {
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
  }

  const renderPage = () => {
    switch (parsed.route) {
      case 'events':
        return (
          <EventsPage
            events={events}
            loading={eventsLoading}
            error={eventsError}
            onSelectEvent={(slug) => navigate('event-detail', slug)}
            onRegisterEvent={(slug) => navigate('event-register', slug)}
          />
        );
      case 'event-detail': {
        const found = events.find((e) => e.slug === parsed.param);
        if (!found) {
          return (
            <EventsPage
              events={events}
              loading={eventsLoading}
              error={
                eventsError ||
                'That event could not be found. It may have been removed or the link may be outdated.'
              }
              onSelectEvent={(slug) => navigate('event-detail', slug)}
              onRegisterEvent={(slug) => navigate('event-register', slug)}
            />
          );
        }
        return (
          <EventDetailPage
            event={found}
            isRegistered={registeredSlugs.includes(found.slug)}
            onRegister={(slug) => navigate('event-register', slug)}
            onBack={() => navigate('events')}
          />
        );
      }
      case 'event-register': {
        const found = events.find((e) => e.slug === parsed.param);
        if (!found) {
          return (
            <EventsPage
              events={events}
              loading={eventsLoading}
              error={
                eventsError ||
                'That event could not be found. It may have been removed or the link may be outdated.'
              }
              onSelectEvent={(slug) => navigate('event-detail', slug)}
              onRegisterEvent={(slug) => navigate('event-register', slug)}
            />
          );
        }
        return (
          <EventRegistrationPage
            event={found}
            onBack={() => navigate('event-detail', found.slug)}
            onSuccess={(slug) =>
              setRegisteredSlugs((prev) =>
                prev.includes(slug) ? prev : [...prev, slug]
              )
            }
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
      case 'dashboard':
      case 'admin':
        return <LoginPage onLogin={handleLogin} />;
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
