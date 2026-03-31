import { Link } from "wouter";
import type { Listing } from "@workspace/api-client-react/src/generated/api.schemas";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Book, Calculator, GraduationCap, Laptop, Package } from "lucide-react";

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  // Format price
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(listing.price);

  // Map category to icon
  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'textbooks':
      case 'books':
        return <Book className="h-5 w-5" />;
      case 'electronics':
      case 'laptops':
      case 'tablets':
        return <Laptop className="h-5 w-5" />;
      case 'calculators':
        return <Calculator className="h-5 w-5" />;
      case 'supplies':
      case 'materials':
        return <GraduationCap className="h-5 w-5" />;
      default:
        return <Package className="h-5 w-5" />;
    }
  };

  // Map condition to readable text
  const getConditionText = (condition: string) => {
    const map: Record<string, string> = {
      'new': 'Brand New',
      'like_new': 'Like New',
      'good': 'Good',
      'fair': 'Fair',
      'poor': 'Poor'
    };
    return map[condition] || condition;
  };

  return (
    <Link href={`/listing/${listing.id}`}>
      <Card className="overflow-hidden cursor-pointer group h-full flex flex-col hover:shadow-lg transition-all duration-300 border-primary/5 hover:border-primary/20 bg-white rounded-2xl">
        <div className="aspect-[4/3] bg-secondary/30 relative overflow-hidden flex items-center justify-center">
          {listing.imageUrl ? (
            <img 
              src={listing.imageUrl} 
              alt={listing.title} 
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" 
              loading="lazy"
            />
          ) : (
            <div className="text-primary/40 group-hover:text-primary/60 transition-colors duration-300 group-hover:scale-110">
              {getCategoryIcon(listing.category)}
            </div>
          )}
          
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge className={`rounded-lg px-2.5 py-0.5 font-medium border-0 shadow-sm ${listing.type === 'buy' ? 'bg-primary text-primary-foreground' : 'bg-emerald-500 text-white'}`}>
              {listing.type === 'buy' ? 'For Sale' : 'For Lend'}
            </Badge>
          </div>
          
          {!listing.available && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
              <Badge variant="secondary" className="px-3 py-1 text-sm rounded-lg shadow-sm border-0 font-semibold text-foreground">
                Unavailable
              </Badge>
            </div>
          )}
        </div>
        
        <CardContent className="p-5 flex-1 flex flex-col gap-2">
          <div className="flex justify-between items-start gap-2">
            <h3 className="font-semibold text-lg line-clamp-1 text-foreground group-hover:text-primary transition-colors">
              {listing.title}
            </h3>
            <span className="font-bold text-lg text-primary whitespace-nowrap">
              {formattedPrice}
            </span>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
            {listing.description}
          </p>
          
          <div className="mt-auto pt-4 flex flex-wrap gap-2">
            <Badge variant="secondary" className="bg-secondary/50 text-secondary-foreground text-xs font-medium rounded-md px-2 py-0.5 border-0">
              {getConditionText(listing.condition)}
            </Badge>
            <Badge variant="secondary" className="bg-secondary/50 text-secondary-foreground text-xs font-medium rounded-md px-2 py-0.5 border-0">
              {listing.category}
            </Badge>
            {listing.type === 'lend' && listing.lendDuration && (
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 text-xs font-medium rounded-md px-2 py-0.5 border-0">
                {listing.lendDuration}
              </Badge>
            )}
          </div>
        </CardContent>
        
        <CardFooter className="p-5 pt-0 text-xs text-muted-foreground flex justify-between items-center border-t border-border/40 mt-2">
          <span className="truncate max-w-[60%] flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-primary/40"></div>
            {listing.collegeName}
          </span>
          <span className="whitespace-nowrap">
            {new Date(listing.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}