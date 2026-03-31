import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";

// Pages
import { Home } from "@/pages/home";
import { SelectRole } from "@/pages/select-role";
import { Register } from "@/pages/register";
import { Login } from "@/pages/login";
import { Colleges } from "@/pages/colleges";
import { Marketplace } from "@/pages/marketplace";
import { ListingDetail } from "@/pages/listing-detail";
import { CreateListing } from "@/pages/create-listing";
import { MyListings } from "@/pages/my-listings";
import { Profile } from "@/pages/profile";
import { Dashboard } from "@/pages/dashboard";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

// A simple protected route wrapper
function ProtectedRoute({ component: Component, ...rest }: any) {
  return (
    <Route {...rest}>
      {(params) => {
        const { user, isLoading } = useAuth();
        
        if (isLoading) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-secondary/10">
              <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
                <p className="text-muted-foreground font-medium animate-pulse">Loading Study Gear...</p>
              </div>
            </div>
          );
        }
        
        if (!user) return <Redirect to="/login" />;
        return <Component params={params} />;
      }}
    </Route>
  );
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/select-role" component={SelectRole} />
        <Route path="/register" component={Register} />
        <Route path="/login" component={Login} />
        <Route path="/colleges" component={Colleges} />
        <Route path="/marketplace" component={Marketplace} />
        <Route path="/listing/:id" component={ListingDetail} />
        
        {/* Protected Routes */}
        <ProtectedRoute path="/create-listing" component={CreateListing} />
        <ProtectedRoute path="/my-listings" component={MyListings} />
        <ProtectedRoute path="/profile" component={Profile} />
        <ProtectedRoute path="/dashboard" component={Dashboard} />
        
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;