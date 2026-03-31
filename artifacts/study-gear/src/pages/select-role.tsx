import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag, Store, HandHeart, ArrowLeft } from "lucide-react";
import type { RegisterRequestRole } from "@workspace/api-client-react/src/generated/api.schemas";

export function SelectRole() {
  const [, setLocation] = useLocation();

  const handleSelectRole = (role: RegisterRequestRole) => {
    // Navigate to register page with role query param
    setLocation(`/register?role=${role}`);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-b from-primary/5 to-background py-12 px-4">
      <div className="w-full max-w-4xl mx-auto">
        <Button asChild variant="ghost" className="mb-8 rounded-full">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back home
          </Link>
        </Button>
        
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground mb-4">How do you want to use Study Gear?</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose your primary role. Don't worry, you can always buy items regardless of what you choose, but selecting Seller or Lender unlocks additional tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Buyer Card */}
          <Card 
            className="cursor-pointer group hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/50 bg-white/80 backdrop-blur-sm rounded-3xl"
            onClick={() => handleSelectRole("buyer")}
            data-testid="role-buyer"
          >
            <CardHeader className="text-center pb-4 pt-8">
              <div className="mx-auto w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <ShoppingBag className="h-10 w-10 text-blue-500" />
              </div>
              <CardTitle className="text-2xl">Buyer</CardTitle>
              <CardDescription className="text-base mt-2">
                I just want to find cheap textbooks and gear.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-8">
              <ul className="text-sm text-muted-foreground space-y-2 mb-6">
                <li>• Browse all campus listings</li>
                <li>• Contact sellers directly</li>
                <li>• Save favorites for later</li>
              </ul>
              <Button variant="outline" className="w-full rounded-full group-hover:bg-primary group-hover:text-white transition-colors">
                Select Buyer
              </Button>
            </CardContent>
          </Card>

          {/* Seller Card */}
          <Card 
            className="cursor-pointer group hover:shadow-xl transition-all duration-300 border-2 hover:border-emerald-500/50 bg-white/80 backdrop-blur-sm rounded-3xl relative overflow-hidden"
            onClick={() => handleSelectRole("seller")}
            data-testid="role-seller"
          >
            <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
              MOST POPULAR
            </div>
            <CardHeader className="text-center pb-4 pt-8">
              <div className="mx-auto w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Store className="h-10 w-10 text-emerald-500" />
              </div>
              <CardTitle className="text-2xl">Seller</CardTitle>
              <CardDescription className="text-base mt-2">
                I want to make money selling my old stuff.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-8">
              <ul className="text-sm text-muted-foreground space-y-2 mb-6">
                <li>• Post unlimited listings</li>
                <li>• Manage your inventory</li>
                <li>• Can also buy items</li>
              </ul>
              <Button variant="outline" className="w-full rounded-full group-hover:bg-emerald-500 group-hover:text-white group-hover:border-emerald-500 transition-colors">
                Select Seller
              </Button>
            </CardContent>
          </Card>

          {/* Lender Card */}
          <Card 
            className="cursor-pointer group hover:shadow-xl transition-all duration-300 border-2 hover:border-purple-500/50 bg-white/80 backdrop-blur-sm rounded-3xl"
            onClick={() => handleSelectRole("lender")}
            data-testid="role-lender"
          >
            <CardHeader className="text-center pb-4 pt-8">
              <div className="mx-auto w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <HandHeart className="h-10 w-10 text-purple-500" />
              </div>
              <CardTitle className="text-2xl">Lender</CardTitle>
              <CardDescription className="text-base mt-2">
                I want to rent out items I still need sometimes.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-8">
              <ul className="text-sm text-muted-foreground space-y-2 mb-6">
                <li>• Set rental durations</li>
                <li>• Define lending terms</li>
                <li>• Can also buy items</li>
              </ul>
              <Button variant="outline" className="w-full rounded-full group-hover:bg-purple-500 group-hover:text-white group-hover:border-purple-500 transition-colors">
                Select Lender
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}