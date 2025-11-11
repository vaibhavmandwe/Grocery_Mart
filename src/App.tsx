import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Home from "./pages/Home";
import Category from "./pages/Category";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import OrderTracking from "./pages/OrderTracking";
import NotFound from "./pages/NotFound";
import Account from "./pages/Account";

// Auth Components
import Auth from "./pages/Auth";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Auth Route */}
            <Route path="/auth" element={<Auth />} />
            
            {/* Customer App Routes - Protected */}
            <Route path="/" element={
              <ProtectedRoute>
                <div className="min-h-screen bg-background">
                  <Header />
                  <main>
                    <Home />
                  </main>
                </div>
              </ProtectedRoute>
            } />
            <Route path="/category/:categoryId" element={
              <ProtectedRoute>
                <div className="min-h-screen bg-background">
                  <Header />
                  <main><Category /></main>
                </div>
              </ProtectedRoute>
            } />
            <Route path="/product/:productId" element={
              <ProtectedRoute>
                <div className="min-h-screen bg-background">
                  <Header />
                  <main><ProductDetail /></main>
                </div>
              </ProtectedRoute>
            } />
            <Route path="/cart" element={
              <ProtectedRoute>
                <div className="min-h-screen bg-background">
                  <Header />
                  <main><Cart /></main>
                </div>
              </ProtectedRoute>
            } />
            <Route path="/checkout" element={
              <ProtectedRoute>
                <div className="min-h-screen bg-background">
                  <Header />
                  <main><Checkout /></main>
                </div>
              </ProtectedRoute>
            } />
            <Route path="/order-success" element={
              <ProtectedRoute>
                <div className="min-h-screen bg-background">
                  <Header />
                  <main><OrderSuccess /></main>
                </div>
              </ProtectedRoute>
            } />
            <Route path="/orders/:orderId" element={
              <ProtectedRoute>
                <div className="min-h-screen bg-background">
                  <Header />
                  <main><OrderTracking /></main>
                </div>
              </ProtectedRoute>
            } />
            <Route path="/account" element={
              <ProtectedRoute>
                <div className="min-h-screen bg-background">
                  <Header />
                  <main><Account /></main>
                </div>
              </ProtectedRoute>
            } />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
