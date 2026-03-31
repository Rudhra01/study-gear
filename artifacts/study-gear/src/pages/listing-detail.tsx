import { useState } from "react";
import { useLocation, useParams, Link } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  useGetListing, 
  useContactSeller, 
  getGetListingQueryKey 
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { 
  MapPin, 
  Clock, 
  Tag, 
  ShieldCheck, 
  User, 
  MessageSquare, 
  CheckCircle2,
  ArrowLeft
} from "lucide-react";

const contactSchema = z.object({
  message: z.string().min(10, "Message must be at least 10 characters").max(500, "Message is too long"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ListingDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: listing, isLoading, isError } = useGetListing(id, {
    query: {
      enabled: !!id,
      queryKey: getGetListingQueryKey(id),
    }
  });

  const contactMutation = useContactSeller();

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      message: "",
    },
  });

  const [messageSent, setMessageSent] = useState(false);

  if (isError) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-2xl font-bold mb-2">Listing not found</h2>
        <p className="text-muted-foreground mb-6">The item you're looking for might have been removed or sold.</p>
        <Button onClick={() => setLocation("/marketplace")}>Back to Marketplace</Button>
      </div>
    );
  }

  if (isLoading || !listing) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="w-24 h-10 mb-6 rounded-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="aspect-video w-full rounded-3xl" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-3xl" />
            <Skeleton className="h-64 w-full rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(listing.price);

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

  const onSubmit = (data: ContactFormValues) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to contact the seller.",
        variant: "destructive",
      });
      setLocation("/login");
      return;
    }

    contactMutation.mutate(
      { id, data },
      {
        onSuccess: () => {
          setMessageSent(true);
          toast({
            title: "Message sent!",
            description: "The seller will receive your message and contact info.",
          });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to send message. Please try again later.",
            variant: "destructive",
          });
        }
      }
    );
  };

  const isOwner = user?.id === listing.sellerId;

  return (
    <div className="min-h-screen bg-secondary/10 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <Button 
          variant="ghost" 
          onClick={() => window.history.back()} 
          className="mb-6 rounded-full -ml-4 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-primary/5">
              {listing.imageUrl ? (
                <div className="aspect-[4/3] md:aspect-video relative bg-secondary/30">
                  <img 
                    src={listing.imageUrl} 
                    alt={listing.title} 
                    className="w-full h-full object-contain"
                  />
                  {!listing.available && (
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
                      <Badge variant="secondary" className="px-4 py-2 text-lg rounded-xl shadow-sm border-0 font-semibold text-foreground">
                        No longer available
                      </Badge>
                    </div>
                  )}
                </div>
              ) : (
                <div className="aspect-[4/3] md:aspect-video relative bg-primary/5 flex items-center justify-center">
                  <Tag className="w-24 h-24 text-primary/20" />
                  {!listing.available && (
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
                      <Badge variant="secondary" className="px-4 py-2 text-lg rounded-xl shadow-sm border-0 font-semibold text-foreground">
                        No longer available
                      </Badge>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-sm border border-primary/5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
                <div>
                  <div className="flex gap-2 mb-3">
                    <Badge className={`rounded-lg px-3 py-1 text-sm font-semibold border-0 shadow-sm ${listing.type === 'buy' ? 'bg-primary text-primary-foreground' : 'bg-emerald-500 text-white'}`}>
                      {listing.type === 'buy' ? 'For Sale' : 'For Lend'}
                    </Badge>
                    <Badge variant="secondary" className="bg-secondary text-secondary-foreground rounded-lg px-3 py-1 text-sm border-0 font-medium">
                      {listing.category}
                    </Badge>
                  </div>
                  <h1 className="text-3xl md:text-4xl font-bold text-foreground">{listing.title}</h1>
                  <p className="text-muted-foreground mt-2 flex items-center gap-2">
                    <Clock className="w-4 h-4" /> 
                    Posted {new Date(listing.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-4xl font-extrabold text-primary shrink-0">
                  {formattedPrice}
                  {listing.type === 'lend' && <span className="text-lg text-muted-foreground font-medium ml-1">total</span>}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-y border-border/50 my-6">
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Condition</span>
                  <span className="font-semibold text-foreground">{getConditionText(listing.condition)}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Campus</span>
                  <span className="font-semibold text-foreground">{listing.collegeName}</span>
                </div>
                {listing.type === 'lend' && listing.lendDuration && (
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Duration</span>
                    <span className="font-semibold text-foreground">{listing.lendDuration}</span>
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-xl font-bold mb-4 text-foreground">Description</h2>
                <div className="prose prose-sm md:prose-base max-w-none text-muted-foreground whitespace-pre-wrap">
                  {listing.description}
                </div>
              </div>

              {listing.type === 'lend' && listing.lendTerms && (
                <div className="mt-8 bg-purple-50 rounded-2xl p-6 border border-purple-100">
                  <h2 className="text-lg font-bold mb-2 text-purple-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5" /> Lending Terms
                  </h2>
                  <p className="text-purple-800/80">{listing.lendTerms}</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="rounded-3xl border-primary/5 shadow-sm overflow-hidden bg-white">
              <CardHeader className="bg-primary/5 pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="w-5 h-5 text-primary" /> Seller Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-xl font-bold text-primary">
                    {listing.sellerName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-lg text-foreground">{listing.sellerName}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {listing.collegeName}
                    </p>
                  </div>
                </div>
                {isOwner && (
                  <div className="mt-4 p-3 bg-secondary/50 rounded-xl text-sm font-medium text-center">
                    This is your listing
                  </div>
                )}
              </CardContent>
            </Card>

            {!isOwner && listing.available && (
              <Card className="rounded-3xl border-primary/5 shadow-sm bg-white">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-primary" /> Contact Seller
                  </CardTitle>
                  <CardDescription>
                    Send a message to arrange the exchange
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {messageSent ? (
                    <div className="py-8 text-center flex flex-col items-center gap-3">
                      <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-2">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <p className="font-semibold text-lg text-emerald-800">Message sent!</p>
                      <p className="text-sm text-muted-foreground">
                        The seller will receive your contact details and reach out to you soon.
                      </p>
                    </div>
                  ) : !user ? (
                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground mb-4">You must be logged in to contact sellers.</p>
                      <Button asChild className="w-full rounded-xl">
                        <Link href={`/login?redirect=/listing/${id}`}>Log In</Link>
                      </Button>
                    </div>
                  ) : (
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                          control={form.control}
                          name="message"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="sr-only">Message</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder={`Hi ${listing.sellerName.split(' ')[0]}, I'm interested in this item...`} 
                                  className="resize-none min-h-[120px] rounded-xl bg-secondary/30 border-transparent focus:bg-white focus:border-primary transition-colors"
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="submit" 
                          className="w-full rounded-xl h-12 text-base font-semibold"
                          disabled={contactMutation.isPending}
                        >
                          {contactMutation.isPending ? "Sending..." : "Send Message"}
                        </Button>
                      </form>
                    </Form>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}