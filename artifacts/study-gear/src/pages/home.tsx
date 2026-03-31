import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetFeaturedListings } from "@workspace/api-client-react";
import { ListingCard } from "@/components/listing-card";
import { BookOpen, TrendingUp, Users, ShieldCheck, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function Home() {
  const { data: featuredListings, isLoading } = useGetFeaturedListings({ limit: 6 }, {
    query: {
      queryKey: ["featured-listings"],
    }
  });

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 to-background pt-24 pb-32">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-background to-background -z-10"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/60 border border-primary/10 text-primary mb-6 shadow-sm backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
              <span className="text-xs font-semibold uppercase tracking-wider">Your Campus Marketplace</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground mb-6 leading-tight">
              Study gear that <br className="hidden md:block"/> 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">doesn't break the bank</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Buy, sell, and lend textbooks, electronics, and supplies with students right on your campus. Built for broke college students.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="rounded-full px-8 h-14 text-base shadow-lg shadow-primary/20 w-full sm:w-auto">
                <Link href="/marketplace">
                  Browse Gear <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full px-8 h-14 text-base bg-white w-full sm:w-auto hover:bg-secondary/50">
                <Link href="/select-role">
                  Start Selling
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl mx-auto">
            <div className="flex flex-col items-center text-center group">
              <div className="h-16 w-16 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">Campus Exclusive</h3>
              <p className="text-muted-foreground leading-relaxed">Trade safely with verified students from your own college. No shipping hassles.</p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="h-16 w-16 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm">
                <TrendingUp className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">Save & Earn</h3>
              <p className="text-muted-foreground leading-relaxed">Get textbooks for less, or make money back on gear you no longer need.</p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="h-16 w-16 rounded-2xl bg-purple-50 text-purple-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">Lend & Borrow</h3>
              <p className="text-muted-foreground leading-relaxed">Only need a calculator for an exam? Borrow it for a fraction of the cost.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2 text-foreground">Fresh on Campus</h2>
              <p className="text-muted-foreground">Recently added study materials near you.</p>
            </div>
            <Button asChild variant="ghost" className="hidden sm:flex text-primary hover:text-primary hover:bg-primary/5 rounded-full">
              <Link href="/marketplace">View all <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              Array(6).fill(0).map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <Skeleton className="h-[200px] w-full rounded-2xl" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))
            ) : featuredListings && featuredListings.length > 0 ? (
              featuredListings.map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground bg-white rounded-3xl border border-dashed border-border/60">
                <div className="mx-auto w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mb-4">
                  <BookOpen className="h-8 w-8 text-primary/40" />
                </div>
                <p className="text-lg font-medium">No listings found yet.</p>
                <p className="text-sm mt-1">Be the first to post an item!</p>
                <Button asChild className="mt-6 rounded-full shadow-sm">
                  <Link href="/select-role">Start Selling</Link>
                </Button>
              </div>
            )}
          </div>
          
          <div className="mt-10 sm:hidden">
            <Button asChild variant="outline" className="w-full rounded-full h-12">
              <Link href="/marketplace">View all listings</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}