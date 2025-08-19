import { useState } from 'react';
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import StartupTransition from "./components/StartupTransition";
import SplashCursor from "./components/SplashCursor";
import Home from "./pages/home";
import SelectMode from "./pages/select-mode";
import SelectLength from "./pages/select-length";
import Game from "./pages/game";
import Stats from "./pages/stats";
import HowToPlay from "./pages/how-to-play";
import NotFound from "@/pages/not-found";

function Router() {
  const [showStartup, setShowStartup] = useState(true); // Re-enabled startup animation

  if (showStartup) {
    return <StartupTransition onComplete={() => setShowStartup(false)} />;
  }

  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/select-mode" component={SelectMode} />
      <Route path="/select-length" component={SelectLength} />
      <Route path="/game" component={Game} />
      <Route path="/stats" component={Stats} />
      <Route path="/how-to-play" component={HowToPlay} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <SplashCursor />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
