import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { BookOpen, LogOut, User, Menu, Home, Compass, MapPin } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: ReactNode }) {
  const { user, logoutClient } = useAuth();
  const [, setLocation] = useLocation();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        logoutClient();
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="bg-primary/10 p-2 rounded-xl text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-foreground">Study Gear</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/colleges" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
              <MapPin className="h-4 w-4" /> Campuses
            </Link>
            <Link href="/marketplace" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
              <Compass className="h-4 w-4" /> Browse
            </Link>
            {user && (
              <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                <Home className="h-4 w-4" /> Dashboard
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="hidden md:flex items-center gap-4">
                {(user.role === 'seller' || user.role === 'lender') && (
                  <Button asChild variant="secondary" className="rounded-full shadow-sm" size="sm">
                    <Link href="/create-listing">Post Item</Link>
                  </Button>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-9 w-9 rounded-full bg-primary/5 hover:bg-primary/15 transition-colors">
                      <User className="h-5 w-5 text-primary" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl border-primary/10 shadow-lg">
                    <div className="flex items-center justify-start gap-2 p-2">
                      <div className="flex flex-col space-y-1 leading-none">
                        <p className="font-medium">{user.name}</p>
                        <p className="w-[200px] truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <div className="my-1 h-px bg-border" />
                    <DropdownMenuItem asChild className="rounded-xl cursor-pointer">
                      <Link href="/profile" className="w-full flex items-center">
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    {(user.role === 'seller' || user.role === 'lender') && (
                      <DropdownMenuItem asChild className="rounded-xl cursor-pointer">
                        <Link href="/my-listings" className="w-full flex items-center">
                          My Listings
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem className="text-destructive focus:text-destructive rounded-xl cursor-pointer" onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-3">
                <Button variant="ghost" asChild className="rounded-full hover:bg-primary/5 hover:text-primary transition-colors">
                  <Link href="/login">Log in</Link>
                </Button>
                <Button asChild className="rounded-full shadow-sm hover:shadow transition-shadow">
                  <Link href="/select-role">Sign up</Link>
                </Button>
              </div>
            )}

            {/* Mobile menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <nav className="flex flex-col gap-4 mt-8">
                  <Link href="/colleges" className="text-lg font-medium text-foreground hover:text-primary transition-colors">Campuses</Link>
                  <Link href="/marketplace" className="text-lg font-medium text-foreground hover:text-primary transition-colors">Browse Marketplace</Link>
                  {user ? (
                    <>
                      <Link href="/dashboard" className="text-lg font-medium text-foreground hover:text-primary transition-colors">Dashboard</Link>
                      <Link href="/profile" className="text-lg font-medium text-foreground hover:text-primary transition-colors">Profile</Link>
                      {(user.role === 'seller' || user.role === 'lender') && (
                        <>
                          <Link href="/create-listing" className="text-lg font-medium text-foreground hover:text-primary transition-colors">Post Item</Link>
                          <Link href="/my-listings" className="text-lg font-medium text-foreground hover:text-primary transition-colors">My Listings</Link>
                        </>
                      )}
                      <Button variant="outline" className="w-full justify-start mt-4 rounded-xl text-destructive" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Log out
                      </Button>
                    </>
                  ) : (
                    <div className="flex flex-col gap-3 mt-4">
                      <Button variant="outline" asChild className="w-full justify-center rounded-xl">
                        <Link href="/login">Log in</Link>
                      </Button>
                      <Button asChild className="w-full justify-center rounded-xl">
                        <Link href="/select-role">Sign up</Link>
                      </Button>
                    </div>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t bg-white py-12 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <div className="bg-primary/10 p-1.5 rounded-lg text-primary">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="font-bold text-lg text-foreground">Study Gear</span>
          </div>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            A marketplace built by students, for students. Buy, sell, and lend study materials seamlessly on your campus.
          </p>
        </div>
      </footer>
    </div>
  );
}