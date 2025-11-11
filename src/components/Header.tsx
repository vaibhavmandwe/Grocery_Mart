import { Link } from "react-router-dom";
import { ShoppingCart, Search, MapPin, Bell, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCartStore } from "@/store/cartStore";
import { useAuth } from "@/contexts/AuthContext";
import { useLocationStore } from "@/store/locationStore";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const { items } = useCartStore();
  const { isAuthenticated, user, signOut } = useAuth();
  const { location, setLocationModalOpen } = useLocationStore();
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        {/* Top Bar */}
        <div className="flex items-center justify-between h-14 text-sm">
          <button 
            onClick={() => setLocationModalOpen(true)}
            className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
          >
            <MapPin className="w-4 h-4" />
            <span>
              Deliver to: <span className="font-medium text-foreground">
                {location ? `${location.area}, ${location.city}` : 'Select location'}
              </span>
            </span>
          </button>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 px-3 text-xs">
                      <User className="w-4 h-4 mr-1" />
                      {user?.name || 'My Account'}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive">
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button variant="ghost" size="sm" className="h-8 px-2">
                  <Bell className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <Link to="/auth">
                <Button variant="default" size="sm" className="h-8 px-3 text-xs">
                  Login / Register
                </Button>
              </Link>
            )}
          </div>
        </div>
        
        {/* Main Header */}
        <div className="flex items-center justify-between h-16 border-t border-border/50">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-primary-foreground font-bold text-lg">🛒</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-primary">BigCart</span>
              <span className="text-xs text-muted-foreground -mt-1">Grocery Store</span>
            </div>
          </Link>

          {/* Search Bar - Always visible */}
          <div className="flex-1 max-w-2xl mx-4 lg:mx-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder="Search products, brands and more..."
                className="pl-12 pr-4 h-12 text-base bg-muted/50 border-0 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:bg-background"
              />
            </div>
          </div>

          {/* Cart */}
          <Link to="/cart">
            <Button variant="ghost" size="lg" className="relative h-12 px-4 rounded-xl hover:bg-primary/10">
              <ShoppingCart className="w-6 h-6 text-primary" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
                  {itemCount}
                </span>
              )}
              <span className="hidden sm:block ml-2 text-sm font-medium">Cart</span>
            </Button>
          </Link>
        </div>
        
        {/* Category Navigation */}
        <div className="flex items-center space-x-6 py-3 overflow-x-auto scrollbar-hide">
          <Link to="/category/fruits" className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-muted/50 transition-colors whitespace-nowrap">
            <span className="text-lg">🍎</span>
            <span className="text-sm font-medium">Fruits</span>
          </Link>
          <Link to="/category/vegetables" className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-muted/50 transition-colors whitespace-nowrap">
            <span className="text-lg">🥬</span>
            <span className="text-sm font-medium">Vegetables</span>
          </Link>
          <Link to="/category/dairy" className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-muted/50 transition-colors whitespace-nowrap">
            <span className="text-lg">🥛</span>
            <span className="text-sm font-medium">Dairy</span>
          </Link>
          <Link to="/category/snacks" className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-muted/50 transition-colors whitespace-nowrap">
            <span className="text-lg">🍿</span>
            <span className="text-sm font-medium">Snacks</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;