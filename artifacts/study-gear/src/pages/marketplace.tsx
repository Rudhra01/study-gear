import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useGetListings, useGetListingStats, useGetColleges } from "@workspace/api-client-react";
import { GetListingsParams, GetListingsType } from "@workspace/api-client-react/src/generated/api.schemas";
import { ListingCard } from "@/components/listing-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, SlidersHorizontal, PackageOpen } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function Marketplace() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const initialCollegeId = searchParams.get("collegeId") ? Number(searchParams.get("collegeId")) : undefined;
  
  const [filters, setFilters] = useState<GetListingsParams>({
    collegeId: initialCollegeId,
    type: undefined,
    category: undefined,
    condition: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    search: undefined,
    available: true,
  });

  const [searchInput, setSearchInput] = useState("");

  const { data: listings, isLoading: isLoadingListings } = useGetListings(filters, {
    query: {
      queryKey: ["listings", filters],
    }
  });

  const { data: stats } = useGetListingStats(
    { collegeId: filters.collegeId }, 
    { query: { enabled: !!filters.collegeId || true } }
  );

  const { data: colleges } = useGetColleges();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, search: searchInput || undefined }));
  };

  const updateFilter = (key: keyof GetListingsParams, value: any) => {
    setFilters(prev => {
      const newFilters = { ...prev, [key]: value };
      // Keep URL in sync for collegeId
      if (key === 'collegeId') {
        const params = new URLSearchParams(window.location.search);
        if (value) params.set('collegeId', value.toString());
        else params.delete('collegeId');
        window.history.replaceState({}, '', `${window.location.pathname}?${params}`);
      }
      return newFilters;
    });
  };

  const clearFilters = () => {
    setFilters({
      collegeId: filters.collegeId, // Keep college selection
      available: true,
    });
    setSearchInput("");
  };

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Campus</Label>
        <Select 
          value={filters.collegeId?.toString() || "all"} 
          onValueChange={(val) => updateFilter("collegeId", val === "all" ? undefined : Number(val))}
        >
          <SelectTrigger className="rounded-xl h-11 bg-white">
            <SelectValue placeholder="All Colleges" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="all">All Colleges</SelectItem>
            {colleges?.map(c => (
              <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator className="bg-border/60" />

      <div className="space-y-2">
        <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Type</Label>
        <Select 
          value={filters.type || "all"} 
          onValueChange={(val) => updateFilter("type", val === "all" ? undefined : val as GetListingsType)}
        >
          <SelectTrigger className="rounded-xl h-11 bg-white">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="buy">For Sale</SelectItem>
            <SelectItem value="lend">For Lend</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator className="bg-border/60" />

      <div className="space-y-2">
        <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Category</Label>
        <Select 
          value={filters.category || "all"} 
          onValueChange={(val) => updateFilter("category", val === "all" ? undefined : val)}
        >
          <SelectTrigger className="rounded-xl h-11 bg-white">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="Textbooks">Textbooks</SelectItem>
            <SelectItem value="Electronics">Electronics</SelectItem>
            <SelectItem value="Supplies">Supplies</SelectItem>
            <SelectItem value="Dorm">Dorm Essentials</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator className="bg-border/60" />

      <div className="space-y-2">
        <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Condition</Label>
        <Select 
          value={filters.condition || "all"} 
          onValueChange={(val) => updateFilter("condition", val === "all" ? undefined : val)}
        >
          <SelectTrigger className="rounded-xl h-11 bg-white">
            <SelectValue placeholder="Any Condition" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="all">Any Condition</SelectItem>
            <SelectItem value="new">Brand New</SelectItem>
            <SelectItem value="like_new">Like New</SelectItem>
            <SelectItem value="good">Good</SelectItem>
            <SelectItem value="fair">Fair</SelectItem>
            <SelectItem value="poor">Poor</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button variant="outline" className="w-full rounded-xl mt-4" onClick={clearFilters}>
        Reset Filters
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary/20 py-8">
      <div className="container mx-auto px-4">
        
        {/* Stats & Search Header */}
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-primary/5 mb-8">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="w-full md:w-auto">
              <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Marketplace</h1>
              {stats && (
                <div className="flex gap-4 text-sm font-medium text-muted-foreground">
                  <span><span className="text-primary font-bold">{stats.totalListings}</span> Items</span>
                  <span>•</span>
                  <span><span className="text-emerald-500 font-bold">{stats.forSale}</span> For Sale</span>
                  <span>•</span>
                  <span><span className="text-purple-500 font-bold">{stats.forLend}</span> For Lend</span>
                </div>
              )}
            </div>
            
            <div className="w-full md:w-1/2 flex gap-3">
              <form onSubmit={handleSearch} className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Search textbooks, calculators..." 
                  className="pl-12 h-12 rounded-full bg-secondary/30 border-transparent focus:bg-white text-base shadow-sm"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </form>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="h-12 w-12 rounded-full md:hidden shrink-0">
                    <SlidersHorizontal className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:w-[400px]">
                  <SheetHeader className="mb-6">
                    <SheetTitle>Filter Listings</SheetTitle>
                  </SheetHeader>
                  <FilterSidebar />
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden md:block w-64 shrink-0">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-primary/5 sticky top-24">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-primary" /> Filters
              </h2>
              <FilterSidebar />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoadingListings ? (
                Array(6).fill(0).map((_, i) => (
                  <div key={i} className="flex flex-col gap-3">
                    <Skeleton className="h-[200px] w-full rounded-2xl" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))
              ) : listings && listings.length > 0 ? (
                listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))
              ) : (
                <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-border flex flex-col items-center">
                  <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-4">
                    <PackageOpen className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">No listings found</h3>
                  <p className="text-muted-foreground mb-6 max-w-md">
                    We couldn't find any items matching your filters. Try adjusting your search criteria or changing the campus.
                  </p>
                  <Button variant="outline" className="rounded-full" onClick={clearFilters}>
                    Clear all filters
                  </Button>
                </div>
              )}
            </div>
          </main>
        </div>

      </div>
    </div>
  );
}