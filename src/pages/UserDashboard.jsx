import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { Car, Bell, Wrench, MessageSquare, MapPin, CreditCard, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useService } from '@/contexts/ServiceContext';
import { useSocket } from '@/contexts/SocketContext';
import UserHeader from '@/components/user/UserHeader';
import UserOverview from '@/components/user/UserOverview';
import UserRequests from '@/components/user/UserRequests';
import UserNotifications from '@/components/user/UserNotifications';
import UserMessages from '@/components/user/UserMessages';
import LocationSharing from '@/components/user/LocationSharing';
import PaymentForm from '@/components/PaymentForm';
import GoogleMap from '@/components/GoogleMap';

const UserDashboard = () => {
  const { user } = useAuth();
  const { requests, notifications } = useService();
  const { addNotification } = useSocket();
  const [activeTab, setActiveTab] = useState('overview');

  const userRequests = requests.filter(req => req.userId === user.id);
  const unreadNotifications = notifications.filter(n => !n.read);

  const handlePaymentSuccess = (paymentIntent) => {
    addNotification({
      id: Date.now(),
      type: 'success',
      title: 'Payment Successful',
      message: `Payment of $${paymentIntent.amount / 100} completed successfully`
    });
    
    // Emit socket event for real-time payment notification
    if (window.socket) {
      window.socket.emit('user-payment-completed', {
        amount: paymentIntent.amount,
        currency: paymentIntent.currency || 'usd',
        paymentIntentId: paymentIntent.id,
        timestamp: new Date().toISOString()
      });
    }
  };

  const handleServiceRequestCreated = (request) => {
    addNotification({
      id: Date.now(),
      type: 'success',
      title: 'Service Request Created',
      message: `Your ${request.serviceType} request has been submitted successfully`
    });
  };

  const handleLocationShared = (location) => {
    addNotification({
      id: Date.now(),
      type: 'success',
      title: 'Location Shared',
      message: 'Your location has been shared with admins'
    });
  };

  const TABS = [
    { id: 'overview', label: 'Overview', icon: <Car className="w-4 h-4" /> },
    { id: 'requests', label: 'My Requests', icon: <Wrench className="w-4 h-4" /> },
    { id: 'car-customization', label: 'Car Design', icon: <Palette className="w-4 h-4" /> },
    { id: 'location', label: 'Location & Map', icon: <MapPin className="w-4 h-4" /> },
    { id: 'payments', label: 'Payments', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen p-4">
      <Helmet>
        <title>Dashboard - AutoCare Pro</title>
        <meta name="description" content="Manage your vehicle services, track requests, and stay updated with your AutoCare Pro dashboard." />
      </Helmet>

      <UserHeader unreadCount={unreadNotifications.length} onNotificationClick={() => setActiveTab('notifications')} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="flex flex-wrap gap-2 mb-8"
      >
        {TABS.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? "default" : "outline"}
            onClick={() => setActiveTab(tab.id)}
            className={activeTab === tab.id 
              ? "bg-gradient-to-r from-red-600 to-red-700 text-white" 
              : "border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
            }
          >
            {tab.icon}
            {tab.label}
          </Button>
        ))}
      </motion.div>

      {activeTab === 'overview' && <UserOverview userRequests={userRequests} unreadNotifications={unreadNotifications} user={user} />}
      {activeTab === 'requests' && <UserRequests userRequests={userRequests} />}
      {activeTab === 'car-customization' && (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white mb-4">3D Car Customization</h2>
            <p className="text-gray-300 mb-6">Design your dream car with our interactive 3D customization tool</p>
            <Button 
              onClick={() => window.location.href = '/car-customization'}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 text-lg"
            >
              <Palette className="w-5 h-5 mr-2" />
              Start Designing
            </Button>
          </div>
        </div>
      )}
      {activeTab === 'location' && (
        <div className="space-y-6">
          <LocationSharing />
          <GoogleMap 
            showUserLocations={false}
            allowLocationSharing={true}
            onLocationShared={handleLocationShared}
          />
        </div>
      )}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white mb-6">Payment Options</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Make a Payment</h3>
              <PaymentForm onPaymentSuccess={handlePaymentSuccess} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Payment History</h3>
              <Card className="glass-effect border-red-900/30">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-black/30 rounded">
                      <div>
                        <p className="text-white font-medium">Vehicle Pickup</p>
                        <p className="text-gray-400 text-sm">Today, 2:30 PM</p>
                      </div>
                      <Badge variant="outline" className="text-green-400">$50.00</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-black/30 rounded">
                      <div>
                        <p className="text-white font-medium">Brake Repair</p>
                        <p className="text-gray-400 text-sm">Yesterday, 10:15 AM</p>
                      </div>
                      <Badge variant="outline" className="text-green-400">$150.00</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-black/30 rounded">
                      <div>
                        <p className="text-white font-medium">Oil Change</p>
                        <p className="text-gray-400 text-sm">Last Week</p>
                      </div>
                      <Badge variant="outline" className="text-green-400">$45.00</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
      {activeTab === 'notifications' && <UserNotifications notifications={notifications} />}
      {activeTab === 'messages' && <UserMessages />}
    </div>
  );
};

export default UserDashboard;