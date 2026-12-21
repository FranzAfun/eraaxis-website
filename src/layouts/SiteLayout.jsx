import { Component, Suspense, lazy } from "react";
import { useLocation } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { useSeason } from "../hooks/useSeason";
import { useSnow } from "../hooks/useSnow";
import SeasonalSnow from "../components/layout/SeasonalSnow";
import { isSnowPage } from "../components/layout/snowRoutes";

// Lazy + a local error boundary, not a plain top-level import: a browser
// extension (ad/tracker blocker) blocking this one chunk must never be able
// to take down the rest of the site. A static import fails at module-load
// time, before React has any control, so an error boundary around it can't
// help — lazy() turns a blocked/failed fetch into a render-time rejection
// that Suspense + the boundary below can actually catch.
const PrivacyNotice = lazy(() => import("../components/ui/PrivacyNotice"));

class OptionalFeatureBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function SiteLayout({ children }) {
  const season = useSeason();
  const { pathname } = useLocation();
  const { snowOff, reducedMotion, toggleSnow } = useSnow();
  // Less motion: no falling snow, only the settled drifts (see SnowCanvas).
  const snowAvailable = season === "christmas" && isSnowPage(pathname);
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-background)]">
      <Header season={season} />
      {/* At least a screen tall, so the footer starts below the fold while a
          page's code is still arriving, instead of showing and then being
          pushed down (a layout shift Lighthouse counts). On a page shorter than
          that, its last section stretches to fill the space, so the page's own
          colour fills it rather than a white band above the footer. */}
      <main className="flex min-h-[100svh] flex-1 flex-col pt-20 [&>*:last-child]:grow [&>.contents>*:last-child]:grow">{children}</main>
      <Footer season={season} snowOff={snowOff} onToggleSnow={snowAvailable ? toggleSnow : undefined} />
      {snowAvailable && !snowOff && <OptionalFeatureBoundary><SeasonalSnow still={reducedMotion} /></OptionalFeatureBoundary>}
      <OptionalFeatureBoundary>
        <Suspense fallback={null}>
          <PrivacyNotice />
        </Suspense>
      </OptionalFeatureBoundary>
    </div>
  );
}
