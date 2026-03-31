import { Link } from "wouter";
import { 
  useGetListingStats, 
  useGetFeaturedListings,
  useGetUserListings
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/listing-card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  ShoppingBag, 
  Store, 
  HandHeart, 
  TrendingUp, 
  BookOpen, 
  DollarSign, 
  Activity,
  ArrowRight
} from "lucide-react";

export function Dashboard() {
  const { user } = useAuth();
  
  // Queries
  const { data: stats, isLoading: isLoadingStats } = useGetListingStats({ collegeId: user?.collegeId });
  
  const { data: featuredListings, isLoading: isLoadingFeatured } = useGetFeaturedListings(
    { collegeId: user?.collegeId, limit: 3 },
    { query: { enabled: user?.role === 'buyer' } }
  );
  
  const { data: userListings, isLoading: isLoadingUserListings } = useGetUserListings(
    user?.id || 0,
    { query: { enabled: user?.role === 'seller' || user?.role === 'lender' } }
  );

  if (!user) return null;

  const isSellerOrLender = user.role === 'seller' || user.role === 'lender';
  
  // Calculate specific user stats if seller/lender
  const activeListingsCount = userListings?.filter(l => l.available).length || 0;
  const totalInventoryValue = userListings?.filter(l => l.available).reduce((acc, curr) => acc + curr.price, 0) || 0;

  return (
    <div className="min-h-screen bg-secondary/10 py-8 px-4">
      <div className="container mx-auto max-w-6xl space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-8 rounded-[2rem] shadow-sm border border-primary/5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shrink-0">
              {user.role === 'buyer' && <ShoppingBag className="w-8 h-8" />}
              {user.role === 'seller' && <Store className="w-8 h-8" />}
              {user.role === 'lender' && <HandHeart className="w-8 h-8" />}
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Welcome back, {user.name.split(' ')[0]}
              </h1>
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <span className="capitalize font-medium text-primary">{user.role}</span> • {user.collegeName}
              </p>
            </div>
          </div>
          
          {isSellerOrLender && (
            <Button asChild className="rounded-full shadow-sm md:w-auto w-full">
              <Link href="/create-listing">Post New Item</Link>
            </Button>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isSellerOrLender ? (
            // Personal Stats for Sellers/Lenders
            <>
              <Card className="rounded-2xl border-0 shadow-sm overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Activity className="w-16 h-16" />
                </div>
                <CardContent className="p-6 relative z-10">
                  <p className="text-sm font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Active Items</p>
                  <p className="text-3xl font-extrabold text-foreground">{isLoadingUserListings ? '-' : activeListingsCount}</p>
                </CardContent>
              </Card>
              <Card className="rounded-2xl border-0 shadow-sm overflow-hidden relative group bg-primary/5">
                <div className="absolute top-0 right-0 p-4 text-primary opacity-10 group-hover:opacity-20 transition-opacity">
                  <DollarSign className="w-16 h-16" />
                </div>
                <CardContent className="p-6 relative z-10">
                  <p className="text-sm font-semibold text-primary/80 mb-1 uppercase tracking-wider">Total Value</p>
                  <p className="text-3xl font-extrabold text-primary">${isLoadingUserListings ? '-' : totalInventoryValue.toFixed(2)}</p>
                </CardContent>
              </Card>
              <Card className="rounded-2xl border-0 shadow-sm overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <BookOpen className="w-16 h-16" />
                </div>
                <CardContent className="p-6 relative z-10">
                  <p className="text-sm font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Campus Items</p>
                  <p className="text-3xl font-extrabold text-foreground">{isLoadingStats ? '-' : stats?.totalListings}</p>
                </CardContent>
              </Card>
              <Card className="rounded-2xl border-0 shadow-sm overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <TrendingUp className="w-16 h-16" />
                </div>
                <CardContent className="p-6 relative z-10">
                  <p className="text-sm font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Avg Price</p>
                  <p className="text-3xl font-extrabold text-foreground">${isLoadingStats ? '-' : Math.round(stats?.avgPrice || 0)}</p>
                </CardContent>
              </Card>
            </>
          ) : (
            // Campus Stats for Buyers
            <>
              <Card className="rounded-2xl border-0 shadow-sm overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <BookOpen className="w-16 h-16" />
                </div>
                <CardContent className="p-6 relative z-10">
                  <p className="text-sm font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Total Items</p>
                  <p className="text-3xl font-extrabold text-foreground">{isLoadingStats ? '-' : stats?.totalListings}</p>
                </CardContent>
              </Card>
              <Card className="rounded-2xl border-0 shadow-sm overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-4 text-emerald-500 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Store className="w-16 h-16" />
                </div>
                <CardContent className="p-6 relative z-10">
                  <p className="text-sm font-semibold text-emerald-600 mb-1 uppercase tracking-wider">For Sale</p>
                  <p className="text-3xl font-extrabold text-emerald-700">{isLoadingStats ? '-' : stats?.forSale}</p>
                </CardContent>
              </Card>
              <Card className="rounded-2xl border-0 shadow-sm overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-4 text-purple-500 opacity-10 group-hover:opacity-20 transition-opacity">
                  <HandHeart className="w-16 h-16" />
                </div>
                <CardContent className="p-6 relative z-10">
                  <p className="text-sm font-semibold text-purple-600 mb-1 uppercase tracking-wider">For Lend</p>
                  <p className="text-3xl font-extrabold text-purple-700">{isLoadingStats ? '-' : stats?.forLend}</p>
                </CardContent>
              </Card>
              <Card className="rounded-2xl border-0 shadow-sm overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <TrendingUp className="w-16 h-16" />
                </div>
                <CardContent className="p-6 relative z-10">
                  <p className="text-sm font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Avg Price</p>
                  <p className="text-3xl font-extrabold text-foreground">${isLoadingStats ? '-' : Math.round(stats?.avgPrice || 0)}</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Main Content Area */}
        <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-primary/5">
          {user.role === 'buyer' ? (
            <>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-foreground">Recommended for you</h2>
                <Button asChild variant="ghost" className="text-primary hover:text-primary hover:bg-primary/5 rounded-full">
                  <Link href="/marketplace">View all <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {isLoadingFeatured ? (
                  Array(3).fill(0).map((_, i) => (
                    <div key={i} className="flex flex-col gap-3">
                      <Skeleton className="h-[200px] w-full rounded-2xl" />
                      <Skeleton className="h-6 w-3/4" />
                    </div>
                  ))
                ) : featuredListings && featuredListings.length > 0 ? (
                  featuredListings.map(listing => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center text-muted-foreground">
                    <p>No featured items available right now.</p>
                    <Button asChild variant="outline" className="mt-4 rounded-full">
                      <Link href="/marketplace">Browse Marketplace</Link>
                    </Button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-foreground">Your recent listings</h2>
                <Button asChild variant="ghost" className="text-primary hover:text-primary hover:bg-primary/5 rounded-full">
                  <Link href="/my-listings">Manage inventory <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {isLoadingUserListings ? (
                  Array(3).fill(0).map((_, i) => (
                    <div key={i} className="flex flex-col gap-3">
                      <Skeleton className="h-[200px] w-full rounded-2xl" />
                      <Skeleton className="h-6 w-3/4" />
                    </div>
                  ))
                ) : userListings && userListings.length > 0 ? (
                  userListings.slice(0, 3).map(listing => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed rounded-2xl">
                    <p>You haven't posted anything yet.</p>
                    <Button asChild className="mt-4 rounded-full shadow-sm">
                      <Link href="/create-listing">Create your first listing</Link>
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}