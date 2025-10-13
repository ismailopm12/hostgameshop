import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Wallet, 
  Settings, 
  HelpCircle,
  LogOut,
  Facebook,
  Youtube,
  Phone as WhatsApp
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const user = {
    name: "John Doe",
    email: "bdgamesbazar.net@gmail.com",
    phone: "09613827683",
    joinDate: "January 2024",
    balance: "৳1,250.00",
    totalOrders: 15,
    avatar: "JD"
  };

  const handleSave = () => {
    setIsEditing(false);
    toast({
      title: "Profile Updated",
      description: "Your profile has been updated successfully",
    });
  };

  const contactInfo = [
    { icon: Phone, label: "Phone", value: "09613827683", color: "text-blue-500" },
    { icon: Mail, label: "Email", value: "bdgamesbazar.net@gmail.com", color: "text-red-500" }
  ];

  const socialLinks = [
    { icon: Facebook, label: "Facebook", color: "text-blue-600" },
    { icon: Youtube, label: "YouTube", color: "text-red-600" },
    { icon: WhatsApp, label: "WhatsApp", color: "text-green-500" }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Profile Header */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
                <div className="flex flex-col items-center space-y-3">
                  <Avatar className="w-20 h-20">
                    <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                      {user.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <h1 className="text-xl font-bold">{user.name}</h1>
                    <p className="text-sm text-muted-foreground">Member since {user.joinDate}</p>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-2 gap-4 w-full">
                  <Card className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                    <CardContent className="p-4 text-center">
                      <Wallet className="w-6 h-6 mx-auto mb-2" />
                      <p className="text-sm opacity-90">Balance</p>
                      <p className="text-lg font-bold">{user.balance}</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                    <CardContent className="p-4 text-center">
                      <Calendar className="w-6 h-6 mx-auto mb-2" />
                      <p className="text-sm opacity-90">Orders</p>
                      <p className="text-lg font-bold">{user.totalOrders}</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>Contact Us</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {contactInfo.map((contact, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
                  <contact.icon className={`w-5 h-5 ${contact.color}`} />
                  <div>
                    <p className="text-sm text-muted-foreground">{contact.label}</p>
                    <p className="font-medium">{contact.value}</p>
                  </div>
                </div>
              ))}

              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200 text-center">
                  ওয়েবসাইটে কোনো সমস্যা থাকলে এখানে আবিযোগ জানাতে পারি।
                </p>
              </div>

              <Button className="w-full" variant="outline">
                আবিযোগ এবং সমস্যা
              </Button>
            </CardContent>
          </Card>

          {/* Social Links */}
          <Card>
            <CardHeader>
              <CardTitle>Follow Us</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {socialLinks.map((social, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="flex flex-col items-center space-y-2 h-16"
                  >
                    <social.icon className={`w-5 h-5 ${social.color}`} />
                    <span className="text-xs">{social.label}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <Settings className="w-4 h-4 mr-2" />
                Account Settings
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <HelpCircle className="w-4 h-4 mr-2" />
                Help & Support
              </Button>
              <Button variant="outline" className="w-full justify-start text-red-500 hover:text-red-600">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </CardContent>
          </Card>

          {/* Footer Info */}
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground">
                গেমস বাজারের সাথে টুপটাপ হবে এখনই নিবন্ধন, চাপ-পে-টুপটাপ✅
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                © 2025 BD Games Bazar All rights reserved |
              </p>
              <p className="text-xs text-muted-foreground">
                Developed by ER Nahin
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export default Profile;