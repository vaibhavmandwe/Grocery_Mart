import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CreditCard, MapPin, User, Phone, Clock, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useProducts } from "@/hooks/useProducts";
import { motion } from 'framer-motion';
import { useAuth } from "@/contexts/AuthContext";
import { useLocationStore } from "@/store/locationStore";

const deliverySlots = [
  "9:00 AM - 11:00 AM",
  "12:00 PM - 3:00 PM",
  "3:00 PM - 6:00 PM",
  "6:00 PM - 9:00 PM",
];

const Checkout = () => {
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const location = useLocationStore();
  const { data: products = [] } = useProducts();
  const totalPrice = getTotalPrice();
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedSlot, setSelectedSlot] = useState(deliverySlots[0]);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi'>('cod');
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    upiId: "",
  });

  // Auto-fill from profile and location
  useEffect(() => {
    if (location.location?.city && location.location?.area) {
      setFormData(prev => ({
        ...prev,
        address: `${location.location?.area}, ${location.location?.city}`,
        city: location.location?.city || '',
        postalCode: location.location?.pincode || '',
      }));
    }
  }, [location.location]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    try {
      // Check if user is authenticated
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please sign in to place an order.",
          variant: "destructive"
        });
        return;
      }

      // Prepare order data
      const orderData = {
        amount: totalPrice + (totalPrice * 0.1), // Including tax
        shipping_address: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postal_code: formData.postalCode
        },
        delivery_slot: selectedSlot,
        payment_method: paymentMethod
      };

      // Prepare order items
      const orderItems = items.map(item => {
        const product = products.find(p => p.id === item.id);
        return {
          product_id: item.id,
          unit_price: item.price,
          qty: item.quantity,
          variant: {}
        };
      });

      // Place the order using the RPC function
      const { data, error } = await supabase.rpc('place_order', {
        order_data: orderData,
        items: orderItems
      });

      if (error) {
        throw error;
      }

      if (!data) {
        throw new Error('No response from order placement');
      }

      // Clear cart
      clearCart();
      
      const orderResponse = data as { success: boolean; order_id: string; amount: number };
      
      // Redirect to success page
      navigate(`/order-success?orderId=${orderResponse.order_id}&amount=${orderResponse.amount}`);
      
    } catch (error: any) {
      console.error('Order placement error:', error);
      toast({
        title: "Order failed",
        description: error.message || "Failed to place order. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center max-w-md mx-auto">
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Your cart is empty
            </h1>
            <p className="text-muted-foreground mb-6">
              Add some items to your cart before checking out.
            </p>
            <Link to="/">
              <Button size="lg" className="bg-gradient-fresh hover:bg-fresh-dark">
                Start Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-4 md:py-8 px-3 md:px-4 pb-32 md:pb-8">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <Link to="/cart">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Cart
            </Button>
          </Link>
          
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Checkout
          </h1>
          
          {/* Progress Steps */}
          <div className="flex items-center justify-between md:justify-start md:gap-2 mt-4 md:mt-6 overflow-x-auto">
            {[
              { num: 1, label: 'Cart' },
              { num: 2, label: 'Address' },
              { num: 3, label: 'Payment' }
            ].map((step, index) => (
              <div key={step.num} className="flex items-center min-w-fit">
                <div className={`flex items-center gap-1.5 md:gap-2 ${index < 2 ? 'mr-1 md:mr-2' : ''}`}>
                  <div className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-xs md:text-sm font-semibold transition-colors flex-shrink-0 ${
                    currentStep >= step.num 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {currentStep > step.num ? <Check className="w-3 h-3 md:w-4 md:h-4" /> : step.num}
                  </div>
                  <span className={`text-xs md:text-sm font-medium whitespace-nowrap ${
                    currentStep >= step.num ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {step.label}
                  </span>
                </div>
                {index < 2 && (
                  <div className={`h-0.5 w-8 md:w-12 mx-1 md:mx-2 transition-colors flex-shrink-0 ${
                    currentStep > step.num ? 'bg-primary' : 'bg-muted'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-4 md:space-y-6">
              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="w-5 h-5 mr-2" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Delivery Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MapPin className="w-5 h-5 mr-2" />
                    Delivery Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="address">Street Address</Label>
                    <Textarea
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Enter your full address"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="postalCode">Postal Code</Label>
                      <Input
                        id="postalCode"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Delivery Slot */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Clock className="w-5 h-5 mr-2" />
                    Select Delivery Slot
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {deliverySlots.map((slot) => (
                      <motion.button
                        key={slot}
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-3 md:p-4 rounded-lg border-2 text-left transition-all ${
                          selectedSlot === slot
                            ? 'border-primary bg-primary/5'
                            : 'border-muted hover:border-primary/50'
                        }`}
                      >
                        <p className="font-medium text-sm md:text-base">{slot}</p>
                        <p className="text-xs text-muted-foreground mt-1">Available</p>
                      </motion.button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CreditCard className="w-5 h-5 mr-2" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as 'cod' | 'upi')}>
                    <div className="flex items-center space-x-3 p-3 md:p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer">
                      <RadioGroupItem value="cod" id="cod" />
                      <Label htmlFor="cod" className="flex-1 cursor-pointer">
                        <div>
                          <p className="font-medium">Cash on Delivery</p>
                          <p className="text-xs text-muted-foreground">Pay when you receive</p>
                        </div>
                      </Label>
                      <Badge variant="secondary">Recommended</Badge>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-3 md:p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer">
                      <RadioGroupItem value="upi" id="upi" />
                      <Label htmlFor="upi" className="flex-1 cursor-pointer">
                        <div>
                          <p className="font-medium">UPI Payment</p>
                          <p className="text-xs text-muted-foreground">Pay via UPI apps</p>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>

                  {paymentMethod === 'upi' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <Label htmlFor="upiId">UPI ID</Label>
                      <Input
                        id="upiId"
                        name="upiId"
                        placeholder="yourname@upi"
                        value={formData.upiId}
                        onChange={handleInputChange}
                        required={paymentMethod === 'upi'}
                      />
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Order Summary - Hidden on mobile, shown in sticky footer instead */}
            <div className="hidden lg:block lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Order Items */}
                  <div className="space-y-3 max-h-48 overflow-y-auto">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <p className="text-sm font-semibold">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>${totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery</span>
                      <span className="text-fresh">Free</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax</span>
                      <span>${(totalPrice * 0.1).toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span className="text-primary">
                          ${(totalPrice * 1.1).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Button 
                    type="submit"
                    disabled={isProcessing}
                    className="w-full bg-gradient-fresh hover:bg-fresh-dark transition-all duration-200" 
                    size="lg"
                  >
                    {isProcessing ? "Processing..." : "Place Order"}
                  </Button>

                  <div className="text-xs text-muted-foreground text-center">
                    By placing this order, you agree to our terms and conditions
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Mobile Sticky Bottom Summary */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg z-50">
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{items.length} items</span>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Total:</span>
                  <span className="text-lg font-bold text-primary">
                    ${(totalPrice * 1.1).toFixed(2)}
                  </span>
                </div>
              </div>
              <Button 
                type="submit"
                disabled={isProcessing}
                className="w-full bg-gradient-fresh hover:bg-fresh-dark transition-all duration-200" 
                size="lg"
              >
                {isProcessing ? "Processing..." : "Place Order"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;