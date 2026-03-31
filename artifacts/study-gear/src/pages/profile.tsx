import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/lib/auth";
import { useUpdateUser, useGetColleges } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { User, Settings, MapPin, Mail, Phone, Shield } from "lucide-react";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional().nullable(),
  collegeId: z.coerce.number().positive("Please select a college"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function Profile() {
  const { user, refetchUser } = useAuth();
  const { toast } = useToast();
  const { data: colleges } = useGetColleges();
  const updateMutation = useUpdateUser();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
      collegeId: user?.collegeId || 0,
    },
  });

  if (!user) return null;

  const onSubmit = (data: ProfileFormValues) => {
    updateMutation.mutate(
      { data },
      {
        onSuccess: () => {
          toast({
            title: "Profile updated",
            description: "Your profile information has been saved successfully.",
          });
          refetchUser();
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to update profile. Please try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  const getRoleBadgeColor = (role: string) => {
    switch(role) {
      case 'buyer': return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      case 'seller': return 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200';
      case 'lender': return 'bg-purple-100 text-purple-800 hover:bg-purple-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-8">My Profile</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Sidebar / Overview */}
          <div className="md:col-span-1 space-y-6">
            <Card className="rounded-3xl border-primary/5 shadow-sm overflow-hidden bg-white text-center">
              <div className="h-24 bg-gradient-to-r from-primary/20 to-blue-400/20"></div>
              <CardContent className="px-6 pb-8 -mt-12">
                <Avatar className="w-24 h-24 mx-auto border-4 border-white shadow-sm mb-4">
                  <AvatarFallback className="text-2xl font-bold bg-primary text-primary-foreground">
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-xl font-bold text-foreground">{user.name}</h2>
                <Badge className={`mt-2 uppercase tracking-wider text-xs border-0 font-bold ${getRoleBadgeColor(user.role)}`}>
                  {user.role}
                </Badge>
                
                <div className="mt-8 space-y-4 text-sm text-left">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="w-4 h-4 text-primary" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="truncate">{user.collegeName}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Shield className="w-4 h-4 text-primary" />
                    <span>Member since {new Date(user.createdAt).getFullYear()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Edit Form */}
          <div className="md:col-span-2">
            <Card className="rounded-3xl border-primary/5 shadow-sm bg-white">
              <CardHeader className="border-b border-border/40 pb-6 mb-6">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary" /> Profile Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input className="rounded-xl h-11 bg-secondary/30 border-transparent focus:bg-white focus:border-primary transition-colors" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-2">
                      <FormLabel className="text-muted-foreground">Email Address</FormLabel>
                      <Input 
                        value={user.email} 
                        disabled 
                        className="rounded-xl h-11 bg-secondary/10 border-transparent text-muted-foreground cursor-not-allowed" 
                      />
                      <FormDescription>Your college email cannot be changed.</FormDescription>
                    </div>

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number (Optional)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input 
                                className="pl-9 rounded-xl h-11 bg-secondary/30 border-transparent focus:bg-white focus:border-primary transition-colors" 
                                placeholder="(555) 123-4567"
                                {...field} 
                                value={field.value || ""}
                              />
                            </div>
                          </FormControl>
                          <FormDescription>Only shared with buyers/sellers when you agree.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="collegeId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Campus</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value.toString()}>
                            <FormControl>
                              <SelectTrigger className="rounded-xl h-11 bg-secondary/30 border-transparent focus:bg-white focus:border-primary transition-colors">
                                <SelectValue placeholder="Select a college" />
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
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="pt-4 flex justify-end">
                      <Button 
                        type="submit" 
                        className="rounded-xl h-11 px-8 shadow-sm"
                        disabled={updateMutation.isPending || !form.formState.isDirty}
                      >
                        {updateMutation.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}