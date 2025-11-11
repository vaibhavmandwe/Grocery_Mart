import { useState } from "react";
import { Link } from "react-router-dom";
import { User, MapPin, ShoppingBag, CreditCard, LogOut, ChevronRight, Camera, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useUserOrders } from "@/hooks/useOrders";
import { useProfile } from "@/hooks/useProfile";
import { Badge } from "@/components/ui/badge";
import EditProfileDialog from "@/components/account/EditProfileDialog";
import AddressManagement from "@/components/account/AddressManagement";
import { formatDistanceToNow } from "date-fns";

const Account = () => {
  const { user, signOut } = useAuth();
  const { data: orders, isLoading: ordersLoading, refetch: refetchOrders } = useUserOrders();
  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } = useProfile();
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [addressManagementOpen, setAddressManagementOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
  };

  const handleSyncProfile = () => {
    refetchProfile();
    refetchOrders();
  };

  const recentOrders = orders?.slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Profile Card */}
        <Card className="rounded-2xl shadow-sm border border-border/50">
          <CardContent className="p-6">
            {profileLoading ? (
              <div className="flex items-center space-x-4">
                <Skeleton className="w-20 h-20 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-4 w-40" />
                </div>
              </div>
            ) : (
              <div className="flex items-start space-x-4">
                <div className="relative">
                  <Avatar className="w-20 h-20 border-2 border-primary/20">
                    <AvatarImage src={profile?.avatar_url || ""} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
                      {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size="icon"
                    variant="outline"
                    className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-background"
                    onClick={() => setEditProfileOpen(true)}
                  >
                    <Camera className="w-3 h-3" />
                  </Button>
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-foreground">{profile?.full_name || user?.name || "Guest User"}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{profile?.email || user?.email || "No email"}</p>
                  <p className="text-sm text-muted-foreground">{profile?.phone || "No phone"}</p>
                  <Button
                    variant="link"
                    size="sm"
                    className="p-0 h-auto mt-2 text-primary"
                    onClick={() => setEditProfileOpen(true)}
                  >
                    Edit Profile
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSyncProfile}
                  className="rounded-full"
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="rounded-2xl shadow-sm border border-border/50">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{orders?.length || 0}</div>
              <div className="text-xs text-muted-foreground mt-1">Orders</div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl shadow-sm border border-border/50">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">₹{orders?.reduce((sum, o) => sum + Number(o.amount), 0).toFixed(0) || 0}</div>
              <div className="text-xs text-muted-foreground mt-1">Spent</div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl shadow-sm border border-border/50">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">0</div>
              <div className="text-xs text-muted-foreground mt-1">Saved</div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card className="rounded-2xl shadow-sm border border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold">Recent Orders</CardTitle>
              <Link to="/orders">
                <Button variant="ghost" size="sm" className="text-primary p-0 h-auto">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {ordersLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-5 w-16" />
                </div>
              ))
            ) : recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <Link key={order.id} to={`/orders/${order.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-semibold text-foreground">Order #{order.id.slice(0, 8)}</p>
                        <Badge variant={order.status === 'delivered' ? 'default' : 'secondary'} className="text-xs">
                          {order.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground">₹{Number(order.amount).toFixed(2)}</p>
                      <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto mt-1" />
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center py-8">
                <ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No orders yet</p>
                <Link to="/">
                  <Button variant="link" size="sm" className="mt-2">
                    Start Shopping
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Menu Options */}
        <Card className="rounded-2xl shadow-sm border border-border/50">
          <CardContent className="p-4 space-y-2">
            <button
              onClick={() => setAddressManagementOpen(true)}
              className="flex items-center justify-between w-full p-3 rounded-xl hover:bg-muted transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">My Addresses</p>
                  <p className="text-xs text-muted-foreground">Manage delivery addresses</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>

            <button className="flex items-center justify-between w-full p-3 rounded-xl hover:bg-muted transition-colors">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">Payment Methods</p>
                  <p className="text-xs text-muted-foreground">Manage saved cards & UPI</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>

            <button className="flex items-center justify-between w-full p-3 rounded-xl hover:bg-muted transition-colors">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">Account Settings</p>
                  <p className="text-xs text-muted-foreground">Privacy & security</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
          </CardContent>
        </Card>

        {/* Logout */}
        <Button
          onClick={handleLogout}
          variant="destructive"
          className="w-full rounded-xl h-12"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>

      <EditProfileDialog open={editProfileOpen} onOpenChange={setEditProfileOpen} />
      <AddressManagement open={addressManagementOpen} onOpenChange={setAddressManagementOpen} />
    </div>
  );
};

export default Account;
