import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ShoppingCart, Heart, User, Grid3X3, Home as HomeIcon } from "lucide-react";
import SearchOverlay from "@/components/SearchOverlay";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { useLocationStore } from "@/store/locationStore";
import { useAuth } from "@/contexts/AuthContext";
import ProductCard from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import LocationModal from "@/components/LocationModal";
import LocationBar from "@/components/LocationBar";
import LocationBarSkeleton from "@/components/LocationBarSkeleton";
import applesImg from "@/assets/apples.jpg";
import bananasImg from "@/assets/bananas.jpg";
import broccoliImg from "@/assets/broccoli.jpg";
import milkImg from "@/assets/milk.jpg";

const Home = () => {
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  const { location, setLocationModalOpen } = useLocationStore();
  const { isAuthenticated, user } = useAuth();
  const [isLocationLoading, setIsLocationLoading] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);

  // Show location modal after login if location not set
  useEffect(() => {
    if (isAuthenticated && user && !location) {
      const timer = setTimeout(() => {
        setLocationModalOpen(true);
        setIsLocationLoading(false);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (isAuthenticated) {
      // If user is authenticated and has location, stop loading
      setIsLocationLoading(false);
    } else {
      // If not authenticated, don't show loading
      setIsLocationLoading(false);
    }
  }, [isAuthenticated, user, location, setLocationModalOpen]);

  const exclusiveOffers = products.slice(0, 2);
  const bestSelling = products.slice(2, 4);
  const groceryItems = products.slice(4, 6);

  const staticCategories = [
    { name: "Vegetables", image: broccoliImg, color: "bg-green-50" },
    { name: "Fruits", image: applesImg, color: "bg-orange-50" },
    { name: "Beverages", image: milkImg, color: "bg-blue-50" },
    { name: "Grocery", image: bananasImg, color: "bg-yellow-50" },
    { name: "Edible oil", image: applesImg, color: "bg-amber-50" },
    { name: "Household", image: milkImg, color: "bg-purple-50" },
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <LocationModal />
      <SearchOverlay open={searchOpen} onOpenChange={setSearchOpen} />
      
      {/* Header */}
      <div className="bg-background sticky top-0 z-40 border-b border-border/50 backdrop-blur-sm">
        <div className="px-4 py-3">
          {/* Logo */}
          <div className="flex justify-center mb-3">
            <div className="text-2xl">🥕</div>
          </div>
          
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search Store"
              onClick={() => setSearchOpen(true)}
              readOnly
              className="pl-10 py-3 bg-muted/50 border-0 rounded-2xl text-sm focus-visible:ring-2 focus-visible:ring-primary/20 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Location Bar */}
      {isAuthenticated && (
        isLocationLoading ? (
          <LocationBarSkeleton />
        ) : (
          <LocationBar onChangeLocation={() => setLocationModalOpen(true)} />
        )
      )}

      {/* Banner */}
      <div className="px-4 py-4">
        <div className="relative bg-gradient-to-r from-green-100 to-green-200 rounded-2xl p-6 overflow-hidden">
          <div className="absolute right-0 top-0 h-full w-32">
            <img src={broccoliImg} alt="Fresh Vegetables" className="w-full h-full object-cover" />
          </div>
          <div className="relative z-10">
            <h2 className="text-xl font-bold text-gray-800 mb-1">Fresh Vegetables</h2>
            <p className="text-sm text-green-600 font-medium">Get Up To 40% OFF</p>
          </div>
          <div className="flex justify-center mt-4 gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
            <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Exclusive Offer */}
      <div className="px-4 py-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800">Exclusive Offer</h3>
          <Button variant="ghost" className="text-primary text-sm p-0 h-auto">See all</Button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {productsLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="border border-gray-100 rounded-2xl overflow-hidden">
                <CardContent className="p-4">
                  <Skeleton className="aspect-square rounded-xl mb-3" />
                  <Skeleton className="h-4 w-3/4 mb-1" />
                  <Skeleton className="h-3 w-1/2 mb-3" />
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-8 w-8 rounded-xl" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            exclusiveOffers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </div>

      {/* Best Selling */}
      <div className="px-4 py-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800">Best Selling</h3>
          <Button variant="ghost" className="text-primary text-sm p-0 h-auto">See all</Button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {productsLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="border border-gray-100 rounded-2xl overflow-hidden">
                <CardContent className="p-4">
                  <Skeleton className="aspect-square rounded-xl mb-3" />
                  <Skeleton className="h-4 w-3/4 mb-1" />
                  <Skeleton className="h-3 w-1/2 mb-3" />
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-8 w-8 rounded-xl" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            bestSelling.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </div>

      {/* Groceries */}
      <div className="px-4 py-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800">Groceries</h3>
          <Button variant="ghost" className="text-primary text-sm p-0 h-auto">See all</Button>
        </div>
        
        {/* Category Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="bg-orange-50 border-0 rounded-2xl overflow-hidden">
            <CardContent className="p-4 text-center">
              <div className="w-16 h-16 mx-auto mb-2 bg-white rounded-full flex items-center justify-center">
                <span className="text-2xl">🫘</span>
              </div>
              <h4 className="font-semibold text-gray-800">Pulses</h4>
            </CardContent>
          </Card>
          <Card className="bg-green-50 border-0 rounded-2xl overflow-hidden">
            <CardContent className="p-4 text-center">
              <div className="w-16 h-16 mx-auto mb-2 bg-white rounded-full flex items-center justify-center">
                <span className="text-2xl">🌾</span>
              </div>
              <h4 className="font-semibold text-gray-800">Rice</h4>
            </CardContent>
          </Card>
        </div>
        
        {/* Product Cards */}
        <div className="grid grid-cols-2 gap-4">
          {productsLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="border border-gray-100 rounded-2xl overflow-hidden">
                <CardContent className="p-4">
                  <Skeleton className="aspect-square rounded-xl mb-3" />
                  <Skeleton className="h-4 w-3/4 mb-1" />
                  <Skeleton className="h-3 w-1/2 mb-3" />
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-8 w-8 rounded-xl" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            groceryItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3">
        <div className="flex justify-around items-center">
          <Link to="/" className="flex flex-col items-center gap-1">
            <HomeIcon className="w-5 h-5 text-primary" />
            <span className="text-xs font-medium text-primary">Shop</span>
          </Link>
          <div className="flex flex-col items-center gap-1">
            <Grid3X3 className="w-5 h-5 text-gray-400" />
            <span className="text-xs text-gray-400">Explore</span>
          </div>
          <Link to="/cart" className="flex flex-col items-center gap-1">
            <ShoppingCart className="w-5 h-5 text-gray-400" />
            <span className="text-xs text-gray-400">Cart</span>
          </Link>
          <div className="flex flex-col items-center gap-1">
            <Heart className="w-5 h-5 text-gray-400" />
            <span className="text-xs text-gray-400">Favourite</span>
          </div>
          <Link to="/account" className="flex flex-col items-center gap-1">
            <User className="w-5 h-5 text-gray-400" />
            <span className="text-xs text-gray-400">Account</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;