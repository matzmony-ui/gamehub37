import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useLayoutEffect } from "react";
import NavBar from "./components/NavBar.jsx";
import BottomNav from "./components/BottomNav.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import Splash from "./components/Splash.jsx";
import { ToastViewport } from "./components/ui/Toast.jsx";
import Home from "./pages/Home.jsx";
import CreateGroup from "./pages/CreateGroup.jsx";
import GroupDashboard from "./pages/GroupDashboard.jsx";
import DailyGames from "./pages/DailyGames.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import PlayerStats from "./pages/PlayerStats.jsx";
import GroupSettings from "./pages/GroupSettings.jsx";
import Alliances from "./pages/Alliances.jsx";
import Settings from "./pages/Settings.jsx";
import JoinGroup from "./pages/JoinGroup.jsx";

// Disable the browser's automatic scroll restoration. Without this, navigating
// back/forward (or sometimes refreshing) can trigger the browser to restore
// the previous scroll position AFTER our own scroll-to-top runs.
if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

// PageTransition: fades in on mount AND scrolls to top before first paint.
// Using useLayoutEffect (not useEffect) ensures the scroll fires synchronously
// before the browser paints the new page, so there's never a flash of the
// wrong scroll position. Key is the pathname so it remounts on every route change.
function PageTransition({ children }) {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    // Three-pronged scroll reset to handle every browser + timing case:
    //   1. Document element (works when body/html have natural height)
    //   2. Body fallback (Safari quirk)
    //   3. Next-frame retry — covers the case where page content loads async
    //      and lengthens the document after the initial scroll fires.
    const scroll = () => {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
    };
    scroll();
    requestAnimationFrame(scroll);
    // Once more after a tick, in case data fetch lengthens the page
    const t = setTimeout(scroll, 50);
    return () => clearTimeout(t);
  }, [pathname]);

  // No key={pathname} — that was causing a remount race where the scroll
  // fired before the new content laid out. Letting React handle the
  // transition naturally + the scroll calls above handles the rest.
  return (
    <div className="animate-fade-in">
      {children}
    </div>
  );
}

export default function App() {
  return (
    <Splash>
      <div className="min-h-full pb-20">
        <NavBar />
        <ToastViewport />
        <main>
          <PageTransition>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/create-group" element={<RequireAuth><CreateGroup /></RequireAuth>} />
              <Route path="/group/:groupId" element={<RequireAuth><GroupDashboard /></RequireAuth>} />
              <Route path="/group/:groupId/games" element={<RequireAuth><DailyGames /></RequireAuth>} />
              <Route path="/group/:groupId/leaderboard" element={<RequireAuth><Leaderboard /></RequireAuth>} />
              <Route path="/group/:groupId/stats" element={<RequireAuth><PlayerStats /></RequireAuth>} />
              <Route path="/group/:groupId/settings" element={<RequireAuth><GroupSettings /></RequireAuth>} />
              <Route path="/group/:groupId/alliances" element={<RequireAuth><Alliances /></RequireAuth>} />
              <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
              <Route path="/join-group" element={<RequireAuth><JoinGroup /></RequireAuth>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </PageTransition>
        </main>
        <BottomNav />
      </div>
    </Splash>
  );
}
