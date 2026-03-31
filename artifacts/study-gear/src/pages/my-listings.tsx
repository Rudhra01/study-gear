import { useState } from "react";
import { Link } from "wouter";
import { 
  useGetUserListings, 
  useUpdateListing, 
  useDeleteListing,
  getGetUserListingsQueryKey,
  getGetListingsQueryKey,
  getGetListingStatsQueryKey,
  getGetFeaturedListingsQueryKey
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { MoreVertical, Edit, Trash2, Eye, ExternalLink, Box } from "lucide-react";

export function MyListings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: listings, isLoading } = useGetUserListings(user?.id || 0, {
    query: {
      enabled: !!user?.id,
      queryKey: getGetUserListingsQueryKey(user?.id || 0),
    }
  });

  const updateMutation = useUpdateListing();
  const deleteMutation = useDeleteListing();

  const [deleteId, setDeleteId] = useState<number | null>(null);

  const toggleAvailability = (id: number, currentAvailable: boolean) => {
    updateMutation.mutate(
      { id, data: { available: !currentAvailable } },
      {
        onSuccess: () => {
          toast({
            title: "Status updated",
            description: `Listing marked as ${!currentAvailable ? 'available' : 'unavailable'}.`,
          });
          queryClient.invalidateQueries({ queryKey: getGetUserListingsQueryKey(user?.id || 0) });
          queryClient.invalidateQueries({ queryKey: getGetListingsQueryKey() });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to update listing status.",
            variant: "destructive",
          });
        }
      }
    );
  };

  const handleDelete = () => {
    if (!deleteId) return;
    
    deleteMutation.mutate(
      { id: deleteId },
      {
        onSuccess: () => {
          toast({
            title: "Listing deleted",
            description: "Your listing has been permanently removed.",
          });
          queryClient.invalidateQueries({ queryKey: getGetUserListingsQueryKey(user?.id || 0) });
          queryClient.invalidateQueries({ queryKey: getGetListingsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetListingStatsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetFeaturedListingsQueryKey() });
          setDeleteId(null);
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to delete listing.",
            variant: "destructive",
          });
          setDeleteId(null);
        }
      }
    );
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="container mx-auto max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">My Listings</h1>
            <p className="text-muted-foreground mt-1">Manage your active and inactive items.</p>
          </div>
          <Button asChild className="rounded-full shadow-sm">
            <Link href="/create-listing">Post New Item</Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-2xl" />
            ))}
          </div>
        ) : listings && listings.length > 0 ? (
          <div className="space-y-4">
            {listings.map((listing) => (
              <Card key={listing.id} className={`rounded-2xl border-primary/10 overflow-hidden transition-all ${!listing.available ? 'opacity-75 bg-secondary/20' : 'bg-white hover:shadow-md'}`}>
                <CardContent className="p-0 flex flex-col sm:flex-row">
                  <div className="sm:w-48 h-40 sm:h-auto bg-secondary/30 relative shrink-0">
                    {listing.imageUrl ? (
                      <img 
                        src={listing.imageUrl} 
                        alt={listing.title} 
                        className={`w-full h-full object-cover ${!listing.available ? 'grayscale' : ''}`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Box className="w-10 h-10 text-primary/30" />
                      </div>
                    )}
                    <Badge className={`absolute top-3 left-3 rounded-lg border-0 ${listing.type === 'buy' ? 'bg-primary text-primary-foreground' : 'bg-emerald-500 text-white'}`}>
                      {listing.type === 'buy' ? 'Sale' : 'Lend'}
                    </Badge>
                  </div>
                  
                  <div className="p-5 flex-1 flex flex-col sm:flex-row justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold text-foreground line-clamp-1">{listing.title}</h3>
                        {!listing.available && (
                          <Badge variant="secondary" className="text-xs bg-secondary border-0">Unavailable</Badge>
                        )}
                      </div>
                      <p className="text-primary font-bold text-lg mb-3">{formatPrice(listing.price)}</p>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Eye className="w-4 h-4" /> {listing.condition}
                        </span>
                        <span>•</span>
                        <span>{listing.category}</span>
                        <span>•</span>
                        <span>Posted {new Date(listing.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 sm:border-l sm:pl-5 border-border/50">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-muted-foreground">Active</span>
                        <Switch 
                          checked={listing.available} 
                          onCheckedChange={() => toggleAvailability(listing.id, listing.available)}
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button asChild variant="outline" size="sm" className="rounded-xl h-9">
                          <Link href={`/listing/${listing.id}`}>
                            <ExternalLink className="w-4 h-4 mr-2" /> View
                          </Link>
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40 rounded-xl">
                            <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer rounded-lg" onClick={() => setDeleteId(listing.id)}>
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-white rounded-[2rem] border border-dashed border-border/80">
            <div className="mx-auto w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mb-4">
              <Box className="w-8 h-8 text-primary/40" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">No listings yet</h3>
            <p className="text-muted-foreground mb-6">You haven't posted any items for sale or rent.</p>
            <Button asChild className="rounded-full shadow-sm">
              <Link href="/create-listing">Post Your First Item</Link>
            </Button>
          </div>
        )}

        <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
          <AlertDialogContent className="rounded-3xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Listing</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this listing? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-6">
              <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </div>
  );
}