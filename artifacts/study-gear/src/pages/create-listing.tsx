import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateListing, useGetColleges, getGetListingsQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { PlusCircle } from "lucide-react";

const createListingSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100, "Title is too long"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().min(0, "Price cannot be negative"),
  condition: z.enum(["new", "like_new", "good", "fair", "poor"] as const),
  category: z.string().min(1, "Please select a category"),
  type: z.enum(["buy", "lend"] as const),
  lendDuration: z.string().optional().nullable(),
  lendTerms: z.string().optional().nullable(),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  collegeId: z.coerce.number().positive("Please select a college"),
});

type CreateListingFormValues = z.infer<typeof createListingSchema>;

export function CreateListing() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: colleges } = useGetColleges();
  const createMutation = useCreateListing();

  const form = useForm<CreateListingFormValues>({
    resolver: zodResolver(createListingSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      condition: "good",
      category: "",
      type: user?.role === 'lender' ? "lend" : "buy",
      lendDuration: "",
      lendTerms: "",
      imageUrl: "",
      collegeId: user?.collegeId || 0,
    },
  });

  const isLendType = form.watch("type") === "lend";

  const onSubmit = (data: CreateListingFormValues) => {
    // Clean up empty optional fields
    const payload = {
      ...data,
      imageUrl: data.imageUrl || null,
      lendDuration: data.type === 'lend' ? data.lendDuration : null,
      lendTerms: data.type === 'lend' ? data.lendTerms : null,
    };

    createMutation.mutate(
      { data: payload },
      {
        onSuccess: (newListing) => {
          toast({
            title: "Success!",
            description: "Your listing has been published.",
          });
          queryClient.invalidateQueries({ queryKey: getGetListingsQueryKey() });
          setLocation(`/listing/${newListing.id}`);
        },
        onError: (err) => {
          toast({
            title: "Error",
            description: err.error || "Failed to create listing.",
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <div className="min-h-screen bg-secondary/10 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 flex items-center gap-3">
          <div className="bg-primary/10 p-3 rounded-2xl text-primary">
            <PlusCircle className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-foreground">Post an Item</h1>
            <p className="text-muted-foreground">List your gear for sale or rent to students on campus.</p>
          </div>
        </div>

        <Card className="border-0 shadow-xl rounded-[2rem] bg-white overflow-hidden">
          <CardContent className="p-8 sm:p-10">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold border-b pb-2">Basic Info</h3>
                  
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="E.g., TI-84 Plus CE Graphing Calculator" className="rounded-xl h-12 bg-secondary/20 border-transparent focus:bg-white focus:border-primary transition-colors" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="rounded-xl h-12 bg-secondary/20 border-transparent focus:bg-white focus:border-primary transition-colors">
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-xl">
                              <SelectItem value="Textbooks">Textbooks</SelectItem>
                              <SelectItem value="Electronics">Electronics</SelectItem>
                              <SelectItem value="Supplies">Supplies</SelectItem>
                              <SelectItem value="Dorm">Dorm Essentials</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="condition"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Condition</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="rounded-xl h-12 bg-secondary/20 border-transparent focus:bg-white focus:border-primary transition-colors">
                                <SelectValue placeholder="Select condition" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-xl">
                              <SelectItem value="new">Brand New</SelectItem>
                              <SelectItem value="like_new">Like New</SelectItem>
                              <SelectItem value="good">Good</SelectItem>
                              <SelectItem value="fair">Fair</SelectItem>
                              <SelectItem value="poor">Poor</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe the item, any flaws, what course it was for, etc..." 
                            className="resize-none min-h-[120px] rounded-xl bg-secondary/20 border-transparent focus:bg-white focus:border-primary transition-colors"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Image URL (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="https://example.com/image.jpg" className="rounded-xl h-12 bg-secondary/20 border-transparent focus:bg-white focus:border-primary transition-colors" {...field} />
                        </FormControl>
                        <FormDescription>Link to an image of your item</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-6 pt-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Listing Type & Pricing</h3>
                  
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Listing Type</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex flex-col sm:flex-row gap-4"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0 bg-secondary/10 p-4 rounded-xl border border-transparent has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5 flex-1 cursor-pointer transition-all">
                              <FormControl>
                                <RadioGroupItem value="buy" />
                              </FormControl>
                              <FormLabel className="font-medium cursor-pointer w-full">For Sale</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0 bg-secondary/10 p-4 rounded-xl border border-transparent has-[[data-state=checked]]:border-emerald-500 has-[[data-state=checked]]:bg-emerald-50 flex-1 cursor-pointer transition-all">
                              <FormControl>
                                <RadioGroupItem value="lend" className="border-emerald-500 text-emerald-600 focus-visible:ring-emerald-500" />
                              </FormControl>
                              <FormLabel className="font-medium cursor-pointer w-full text-emerald-900">For Lend</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{isLendType ? 'Total Rental Price ($)' : 'Price ($)'}</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                              <Input type="number" min="0" step="0.01" className="pl-8 rounded-xl h-12 bg-secondary/20 border-transparent focus:bg-white focus:border-primary transition-colors text-lg font-semibold" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {isLendType && (
                      <FormField
                        control={form.control}
                        name="lendDuration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Lend Duration</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                              <FormControl>
                                <SelectTrigger className="rounded-xl h-12 bg-emerald-50/50 border-emerald-100 focus:bg-white focus:border-emerald-500 transition-colors">
                                  <SelectValue placeholder="E.g. Full Semester" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="rounded-xl">
                                <SelectItem value="1 Week">1 Week</SelectItem>
                                <SelectItem value="1 Month">1 Month</SelectItem>
                                <SelectItem value="Midterm Season">Midterm Season</SelectItem>
                                <SelectItem value="Full Semester">Full Semester</SelectItem>
                                <SelectItem value="Full Year">Full Year</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  {isLendType && (
                    <FormField
                      control={form.control}
                      name="lendTerms"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lending Terms</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Any specific rules? E.g., 'Requires $50 refundable deposit', 'Must not highlight in book'..." 
                              className="resize-none min-h-[80px] rounded-xl bg-emerald-50/50 border-emerald-100 focus:bg-white focus:border-emerald-500 transition-colors"
                              {...field} 
                              value={field.value || ''}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>

                <div className="space-y-6 pt-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Location</h3>
                  
                  <FormField
                    control={form.control}
                    name="collegeId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Campus</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value ? field.value.toString() : undefined}>
                          <FormControl>
                            <SelectTrigger className="rounded-xl h-12 bg-secondary/20 border-transparent focus:bg-white focus:border-primary transition-colors">
                              <SelectValue placeholder="Select campus" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {colleges?.map((college) => (
                              <SelectItem key={college.id} value={college.id.toString()}>
                                {college.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>The campus where the item is located</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="pt-6 border-t flex justify-end gap-4">
                  <Button type="button" variant="ghost" onClick={() => window.history.back()} className="rounded-xl h-12 px-6">
                    Cancel
                  </Button>
                  <Button type="submit" className="rounded-xl h-12 px-8 text-base shadow-md font-semibold" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Publishing..." : "Publish Listing"}
                  </Button>
                </div>

              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}