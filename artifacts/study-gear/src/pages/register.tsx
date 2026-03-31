import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRegister, useGetColleges } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { RegisterRequestRole } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ArrowLeft } from "lucide-react";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").endsWith(".edu", "Must use a valid .edu college email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["buyer", "seller", "lender"] as const),
  collegeId: z.coerce.number().positive("Please select a college"),
  phone: z.string().optional(),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function Register() {
  const [location, setLocation] = useLocation();
  const { refetchUser } = useAuth();
  
  // Extract role from query params
  const searchParams = new URLSearchParams(window.location.search);
  const initialRole = (searchParams.get("role") as RegisterRequestRole) || "buyer";

  const { data: colleges, isLoading: isLoadingColleges } = useGetColleges();
  const registerMutation = useRegister();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: initialRole,
      collegeId: 0,
      phone: "",
    },
  });

  const onSubmit = (data: RegisterFormValues) => {
    registerMutation.mutate(
      { data },
      {
        onSuccess: () => {
          refetchUser();
          setLocation("/dashboard");
        },
      }
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-b from-primary/5 to-background py-12 px-4 relative">
      <div className="absolute top-4 left-4 md:top-8 md:left-8">
        <Button asChild variant="ghost" className="rounded-full">
          <Link href="/select-role">
            <ArrowLeft className="mr-2 h-4 w-4" /> Change Role
          </Link>
        </Button>
      </div>

      <Card className="w-full max-w-md border-0 shadow-2xl rounded-[2rem] bg-white/90 backdrop-blur-sm overflow-hidden relative">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-400/10 rounded-full blur-3xl -ml-20 -mb-20"></div>

        <CardHeader className="text-center pt-10 pb-6 relative z-10">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
            <BookOpen className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Create your account</CardTitle>
          <CardDescription className="text-base mt-2">
            Join your campus marketplace today
          </CardDescription>
        </CardHeader>
        <CardContent className="px-8 pb-10 relative z-10">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Jane Doe" className="rounded-xl h-12 bg-secondary/30 border-transparent focus:border-primary focus:bg-white transition-colors" {...field} data-testid="input-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>College Email</FormLabel>
                    <FormControl>
                      <Input placeholder="jane.doe@university.edu" type="email" className="rounded-xl h-12 bg-secondary/30 border-transparent focus:border-primary focus:bg-white transition-colors" {...field} data-testid="input-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input placeholder="••••••••" type="password" className="rounded-xl h-12 bg-secondary/30 border-transparent focus:border-primary focus:bg-white transition-colors" {...field} data-testid="input-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="collegeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your College</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value ? field.value.toString() : undefined}>
                      <FormControl>
                        <SelectTrigger className="rounded-xl h-12 bg-secondary/30 border-transparent focus:border-primary focus:bg-white transition-colors" data-testid="select-college">
                          <SelectValue placeholder={isLoadingColleges ? "Loading colleges..." : "Select a college"} />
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

              {/* Hidden role input - passed from previous screen */}
              <input type="hidden" {...form.register("role")} value={initialRole} />

              {registerMutation.isError && (
                <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-sm font-medium border border-destructive/20">
                  {registerMutation.error?.error || "Failed to register. Please try again."}
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full h-12 rounded-xl text-base font-semibold mt-6 shadow-md" 
                disabled={registerMutation.isPending}
                data-testid="button-register"
              >
                {registerMutation.isPending ? "Creating account..." : "Sign up"}
              </Button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-semibold hover:underline">
              Log in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}