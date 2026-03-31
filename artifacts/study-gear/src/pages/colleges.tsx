import { Link } from "wouter";
import { useGetColleges } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Users, BookMarked } from "lucide-react";

export function Colleges() {
  const { data: colleges, isLoading } = useGetColleges();

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground mb-4">Find your campus</h1>
          <p className="text-lg text-muted-foreground">
            Select your college to browse listings from students right on your campus. No shipping, no hassle.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full rounded-[2rem]" />
            ))
          ) : colleges?.length ? (
            colleges.map((college) => (
              <Link key={college.id} href={`/marketplace?collegeId=${college.id}`}>
                <Card className="h-full cursor-pointer group hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/30 bg-white rounded-[2rem] overflow-hidden">
                  <CardContent className="p-8 flex flex-col items-center text-center h-full">
                    <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
                      <MapPin className="h-8 w-8" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors mb-2">
                      {college.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      {college.location}
                    </p>
                    <div className="mt-auto inline-flex items-center gap-2 bg-secondary/50 px-4 py-2 rounded-full text-sm font-medium text-secondary-foreground">
                      <BookMarked className="h-4 w-4" />
                      {college.listingCount} active listings
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <div className="col-span-full py-12 text-center">
              <p className="text-lg text-muted-foreground">No colleges found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}