import { lazy, Suspense, type ComponentType, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Redirect, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { Shell } from '@/components/kit';
import { DepotProvider } from '@/lib/depot-mode';
import { PresenterGate } from '@/components/presenter';
import { BrandThemeProvider } from '@/lib/brand-theme';

const Home = lazy(() => import('@/pages/home'));
const SiteMap = lazy(() => import('@/pages/site-map'));
const RealTimeVoiceTranslation = lazy(() => import('@/pages/real-time-voice-translation'));
const FeatureLiveSync = lazy(() => import('@/pages/feature-livesync'));
const FeatureDataAnalyticsIntegration = lazy(() => import('@/pages/feature-data-analytics-integration'));
const Demos = lazy(() => import('@/pages/demos'));
const DemoJourney = lazy(() => import('@/pages/demo-journey'));
const DemoMoments = lazy(() => import('@/pages/demo-moments'));
const Navigate2 = lazy(() => import('@/pages/navigate-2'));
const Architecture = lazy(() => import('@/pages/architecture'));
const ArchitectureAmazonConnectIac = lazy(() => import('@/pages/architecture-amazon-connect-iac'));
const ArchitectureComponents = lazy(() => import('@/pages/architecture-components'));
const ArchitectureWorkloadLayers = lazy(() => import('@/pages/architecture-workload-layers'));
const ArchitectureSystemOverview = lazy(() => import('@/pages/architecture-system-overview'));
const Sales = lazy(() => import('@/pages/sales'));
const VoiceComparison = lazy(() => import('@/pages/voice-comparison'));
const SalesUseCases = lazy(() => import('@/pages/sales-use-cases'));
const Resources = lazy(() => import('@/pages/resources'));
const Compete = lazy(() => import('@/pages/compete'));
const CompeteFive9 = lazy(() => import('@/pages/compete-five9'));
const ObjectionHandling = lazy(() => import('@/pages/objection-handling'));
const ResourceHowItWorks = lazy(() => import('@/pages/resource-how-it-works'));
const ResourceZccAws = lazy(() => import('@/pages/resource-zcc-aws'));
const ResourceAwsPermissionsSummary = lazy(() => import('@/pages/resource-aws-permissions-summary'));
const ResourceContactFlowAgenticCx = lazy(() => import('@/pages/resource-contact-flow-agentic-cx'));
const ResourceAgenticCxDesignerNodes = lazy(() => import('@/pages/resource-agentic-cx-designer-nodes'));
const ResourceWhatsNew = lazy(() => import('@/pages/resource-whats-new'));
const ResourceCompliance = lazy(() => import('@/pages/resource-compliance'));
const CommunityMonitor = lazy(() => import('@/pages/community-monitor'));
const ResourceRouting = lazy(() => import('@/pages/resource-routing'));
const ResourceCallback = lazy(() => import('@/pages/resource-callback'));
const ResourceOutboundDialers = lazy(() => import('@/pages/resource-outbound-dialers'));
const ResourceSupervisor = lazy(() => import('@/pages/resource-supervisor-command-center'));
const ResourceZccSupervisor = lazy(() => import('@/pages/resource-zcc-supervisor'));
const ResourceCoverage = lazy(() => import('@/pages/resource-amazon-connect-coverage'));
const ResourcePorting = lazy(() => import('@/pages/resource-resporg-number-porting'));
const ResourceStirShaken = lazy(() => import('@/pages/resource-stir-shaken'));
const ResourceAIAgentVoices = lazy(() => import('@/pages/resource-ai-agent-voices'));
const ResourceRealtimeDashboards = lazy(() => import('@/pages/resource-realtime-dashboards'));
const ResourceEvolutionZendesk = lazy(() => import('@/pages/resource-evolution-zendesk'));
const ResourceEndpointTest = lazy(() => import('@/pages/resource-endpoint-test'));
const ResourceFeatureCatalog = lazy(() => import('@/pages/resource-feature-catalog'));
const Agenda = lazy(() => import('@/pages/agenda'));
const DemoInstanceDetails = lazy(() => import('@/pages/demo-instance-details'));
const Pricing = lazy(() => import('@/pages/pricing'));
const SellSheet = lazy(() => import('@/pages/sell-sheet'));
const DemoBrief = lazy(() => import('@/pages/demo-brief'));
const RoomExecutive = lazy(() => import('@/pages/rooms/executive-overview'));
const RoomArchitecture = lazy(() => import('@/pages/rooms/architecture-integrations'));
const RoomAi = lazy(() => import('@/pages/rooms/ai-automation'));
const RoomAgent = lazy(() => import('@/pages/rooms/agent-experience'));

const queryClient = new QueryClient();

function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-8" aria-busy="true" aria-label="Loading">
      <div className="h-40 animate-pulse rounded-3xl bg-[#11110D]/8" />
      <div className="mt-6 grid gap-3 md:grid-cols-3">{[0, 1, 2].map((k) => <div key={k} className="h-32 animate-pulse rounded-2xl bg-[#11110D]/5" />)}</div>
    </div>
  );
}

function gated(C: ComponentType, title: string, detail?: string) {
  return function Gated() {
    return <div className="depot-gate-page"><PresenterGate title={title} detail={detail}><C /></PresenterGate></div>;
  };
}
const GatedPricing = gated(Pricing, 'Pricing and packaging');
const GatedCommunityMonitor = gated(CommunityMonitor, 'Community Monitor', 'Sign in and switch to Presenter Mode to access community monitoring setup. Monitoring and notifications are disabled until configured.');
const GatedSellSheet = gated(SellSheet, 'Internal sell sheet');
const GatedCompete = gated(Compete, 'Compete', 'Internal competitive enablement is available to signed-in presenters.');
const GatedCompeteFive9 = gated(CompeteFive9, 'Five9 battle card', 'Switch to Presenter Mode and sign in to open internal competitive guidance.');
const GatedObjectionHandling = gated(ObjectionHandling, 'Objection Handling', 'Sign in and enter Presenter Mode to open internal customer-conversation guidance.');
const GatedAgenda = gated(Agenda, 'Demo agendas', 'Agendas are shared team workspaces. Enter Presenter Mode to open them; they stay hidden in the customer-facing view.');
const GatedBrief = gated(DemoBrief, 'Demo Researcher', 'Saved research is shared team data. Enter Presenter Mode to open it; it stays hidden in the customer-facing view.');
const GatedFeatureCatalog = gated(ResourceFeatureCatalog, 'Feature Matrix & Asset Catalog', 'Sign in and enter Presenter Mode to browse internal demo environments and assets. Credentials are excluded.');

function Router() {
  return (
    <Shell>
      <RoutedErrorBoundary>
        <Suspense fallback={<PageSkeleton />}>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/site-map" component={SiteMap} />
            <Route path="/features/real-time-voice-translation" component={RealTimeVoiceTranslation} />
            <Route path="/features/livesync" component={FeatureLiveSync} />
            <Route path="/features/data-analytics-integration" component={FeatureDataAnalyticsIntegration} />
            <Route path="/rooms/executive-overview" component={RoomExecutive} />
            <Route path="/rooms/architecture-integrations" component={RoomArchitecture} />
            <Route path="/rooms/ai-automation" component={RoomAi} />
            <Route path="/rooms/agent-experience" component={RoomAgent} />
            <Route path="/rooms/use-cases"><Redirect to="/sales/use-cases-by-vertical" /></Route>
            <Route path="/demos" component={Demos} />
            <Route path="/demos/journey" component={DemoJourney} />
            <Route path="/demos/moments" component={DemoMoments} />
            <Route path="/navigate-2" component={Navigate2} />
            <Route path="/demos/instance-details" component={DemoInstanceDetails} />
            <Route path="/demos/brief" component={GatedBrief} />
            <Route path="/demos/nuggets"><Redirect to="/#features" /></Route>
            <Route path="/architecture" component={Architecture} />
            <Route path="/architecture/amazon-connect-iac" component={ArchitectureAmazonConnectIac} />
            <Route path="/architecture/components" component={ArchitectureComponents} />
            <Route path="/architecture/workload-layers" component={ArchitectureWorkloadLayers} />
            <Route path="/architecture/system-overview" component={ArchitectureSystemOverview} />
            <Route path="/sales" component={Sales} />
            <Route path="/sales/contact-center-vs-voice" component={VoiceComparison} />
            <Route path="/sales/use-cases-by-vertical" component={SalesUseCases} />
            <Route path="/pricing" component={GatedPricing} />
            <Route path="/sell-sheet" component={GatedSellSheet} />
            <Route path="/resources/how-it-works" component={ResourceHowItWorks} />
            <Route path="/resources/zcc-aws" component={ResourceZccAws} />
            <Route path="/resources/aws-permissions-summary" component={ResourceAwsPermissionsSummary} />
            <Route path="/resources/contact-flow-agentic-cx-designer" component={ResourceContactFlowAgenticCx} />
            <Route path="/resources/agentic-cx-designer-nodes" component={ResourceAgenticCxDesignerNodes} />
            <Route path="/resources/whats-new" component={ResourceWhatsNew} />
            <Route path="/resources/compliance" component={ResourceCompliance} />
            <Route path="/compliance"><Redirect to="/resources/compliance" /></Route>
            <Route path="/resources/community-monitor" component={GatedCommunityMonitor} />
            <Route path="/resources/compete" component={GatedCompete} />
            <Route path="/resources/compete/five9" component={GatedCompeteFive9} />
            <Route path="/resources/objection-handling" component={GatedObjectionHandling} />
            <Route path="/resources/routing" component={ResourceRouting} />
            <Route path="/resources/callback" component={ResourceCallback} />
            <Route path="/resources/outbound-dialers" component={ResourceOutboundDialers} />
            <Route path="/resources/supervisor-command-center" component={ResourceSupervisor} />
            <Route path="/resources/zcc-supervisor" component={ResourceZccSupervisor} />
            <Route path="/resources/amazon-connect-coverage" component={ResourceCoverage} />
            <Route path="/resources/resporg-number-porting" component={ResourcePorting} />
            <Route path="/resources/stir-shaken" component={ResourceStirShaken} />
            <Route path="/resources/ai-agent-voices" component={ResourceAIAgentVoices} />
            <Route path="/resources/real-time-dashboards" component={ResourceRealtimeDashboards} />
            <Route path="/resources/evolution-of-zendesk" component={ResourceEvolutionZendesk} />
            <Route path="/resources/tools/amazon-connect-endpoint-test" component={ResourceEndpointTest} />
            <Route path="/resources/tools/feature-matrix-asset-catalog" component={GatedFeatureCatalog} />
            <Route path="/resources" component={Resources} />
            <Route path="/agenda" component={GatedAgenda} />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </RoutedErrorBoundary>
    </Shell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrandThemeProvider>
      <DepotProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </DepotProvider>
      </BrandThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
