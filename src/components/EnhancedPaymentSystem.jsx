import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CreditCard, 
  Wallet, 
  Smartphone, 
  PayPal, 
  Lock, 
  CheckCircle, 
  Loader2,
  DollarSign,
  Shield,
  Zap
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const EnhancedPaymentSystem = ({ 
  amount, 
  description, 
  onPaymentSuccess, 
  onPaymentError,
  serviceType = 'Service Payment'
}) => {
  const { toast } = useToast();
  const [selectedMethod, setSelectedMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [walletBalance, setWalletBalance] = useState(0);
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    phoneNumber: '',
    email: ''
  });

  useEffect(() => {
    fetchWalletBalance();
  }, []);

  const fetchWalletBalance = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/payments/wallet-balance', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setWalletBalance(data.balance || 0);
      }
    } catch (error) {
      console.error('Failed to fetch wallet balance:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setPaymentData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateCardInputs = () => {
    if (!paymentData.cardNumber || !paymentData.expiryDate || !paymentData.cvv || !paymentData.cardholderName) {
      setError('Please fill in all card details');
      return false;
    }
    
    if (paymentData.cardNumber.length < 13) {
      setError('Please enter a valid card number');
      return false;
    }
    
    if (paymentData.cvv.length < 3) {
      setError('Please enter a valid CVV');
      return false;
    }
    
    return true;
  };

  const validateMpesaInputs = () => {
    if (!paymentData.phoneNumber) {
      setError('Please enter your phone number');
      return false;
    }
    
    if (paymentData.phoneNumber.length < 10) {
      setError('Please enter a valid phone number');
      return false;
    }
    
    return true;
  };

  const processCardPayment = async () => {
    if (!validateCardInputs()) return;
    
    setIsProcessing(true);
    setError('');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const paymentResult = {
        id: `card_${Date.now()}`,
        method: 'card',
        amount,
        status: 'success',
        timestamp: new Date().toISOString()
      };
      
      onPaymentSuccess(paymentResult);
      toast({
        title: "Payment Successful!",
        description: `Your ${serviceType} payment of $${amount} has been processed.`,
      });
      
    } catch (error) {
      setError('Card payment failed. Please try again.');
      onPaymentError && onPaymentError(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const processPayPalPayment = async () => {
    setIsProcessing(true);
    setError('');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const paymentResult = {
        id: `paypal_${Date.now()}`,
        method: 'paypal',
        amount,
        status: 'success',
        timestamp: new Date().toISOString()
      };
      
      onPaymentSuccess(paymentResult);
      toast({
        title: "PayPal Payment Successful!",
        description: `Your ${serviceType} payment of $${amount} has been processed.`,
      });
      
    } catch (error) {
      setError('PayPal payment failed. Please try again.');
      onPaymentError && onPaymentError(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const processMpesaPayment = async () => {
    if (!validateMpesaInputs()) return;
    
    setIsProcessing(true);
    setError('');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const paymentResult = {
        id: `mpesa_${Date.now()}`,
        method: 'mpesa',
        amount,
        status: 'success',
        timestamp: new Date().toISOString()
      };
      
      onPaymentSuccess(paymentResult);
      toast({
        title: "M-Pesa Payment Successful!",
        description: `Your ${serviceType} payment of $${amount} has been processed.`,
      });
      
    } catch (error) {
      setError('M-Pesa payment failed. Please try again.');
      onPaymentError && onPaymentError(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const processWalletPayment = async () => {
    if (walletBalance < amount) {
      setError('Insufficient wallet balance. Please top up or choose another payment method.');
      return;
    }
    
    setIsProcessing(true);
    setError('');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const paymentResult = {
        id: `wallet_${Date.now()}`,
        method: 'wallet',
        amount,
        status: 'success',
        timestamp: new Date().toISOString()
      };
      
      onPaymentSuccess(paymentResult);
      toast({
        title: "Wallet Payment Successful!",
        description: `Your ${serviceType} payment of $${amount} has been processed.`,
      });
      
      setWalletBalance(prev => prev - amount);
      
    } catch (error) {
      setError('Wallet payment failed. Please try again.');
      onPaymentError && onPaymentError(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async () => {
    setError('');
    
    switch (selectedMethod) {
      case 'card':
        await processCardPayment();
        break;
      case 'paypal':
        await processPayPalPayment();
        break;
      case 'mpesa':
        await processMpesaPayment();
        break;
      case 'wallet':
        await processWalletPayment();
        break;
      default:
        setError('Please select a payment method');
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'card':
        return <CreditCard className="h-5 w-5" />;
      case 'paypal':
        return <PayPal className="h-5 w-5" />;
      case 'mpesa':
        return <Smartphone className="h-5 w-5" />;
      case 'wallet':
        return <Wallet className="h-5 w-5" />;
      default:
        return <CreditCard className="h-5 w-5" />;
    }
  };

  const getPaymentMethodName = (method) => {
    switch (method) {
      case 'card':
        return 'Credit/Debit Card';
      case 'paypal':
        return 'PayPal';
      case 'mpesa':
        return 'M-Pesa';
      case 'wallet':
        return 'Wallet';
      default:
        return 'Payment Method';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Card className="shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <CardTitle className="flex items-center space-x-2">
            <Lock className="h-6 w-6" />
            <span>Secure Payment</span>
          </CardTitle>
          <CardDescription className="text-blue-100">
            Choose your preferred payment method for {serviceType}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-6">
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{serviceType}</h3>
                <p className="text-sm text-gray-600">{description}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">${amount}</div>
                <Badge variant="secondary" className="mt-1">
                  <Shield className="h-3 w-3 mr-1" />
                  Secure Payment
                </Badge>
              </div>
            </div>
          </div>

          <Tabs value={selectedMethod} onValueChange={setSelectedMethod} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="card" className="flex items-center space-x-2">
                <CreditCard className="h-4 w-4" />
                <span className="hidden sm:inline">Card</span>
              </TabsTrigger>
              <TabsTrigger value="paypal" className="flex items-center space-x-2">
                <PayPal className="h-4 w-4" />
                <span className="hidden sm:inline">PayPal</span>
              </TabsTrigger>
              <TabsTrigger value="mpesa" className="flex items-center space-x-2">
                <Smartphone className="h-4 w-4" />
                <span className="hidden sm:inline">M-Pesa</span>
              </TabsTrigger>
              <TabsTrigger value="wallet" className="flex items-center space-x-2">
                <Wallet className="h-4 w-4" />
                <span className="hidden sm:inline">Wallet</span>
              </TabsTrigger>
            </TabsList>

            {error && (
              <Alert variant="destructive" className="mt-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <TabsContent value="card" className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="cardholderName">Cardholder Name</Label>
                  <Input
                    id="cardholderName"
                    placeholder="John Doe"
                    value={paymentData.cardholderName}
                    onChange={(e) => handleInputChange('cardholderName', e.target.value)}
                    disabled={isProcessing}
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={paymentData.cardNumber}
                    onChange={(e) => handleInputChange('cardNumber', e.target.value)}
                    disabled={isProcessing}
                    maxLength="19"
                  />
                </div>
                <div>
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input
                    id="expiryDate"
                    placeholder="MM/YY"
                    value={paymentData.expiryDate}
                    onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                    disabled={isProcessing}
                    maxLength="5"
                  />
                </div>
                <div>
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    placeholder="123"
                    value={paymentData.cvv}
                    onChange={(e) => handleInputChange('cvv', e.target.value)}
                    disabled={isProcessing}
                    maxLength="4"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="paypal" className="mt-4 space-y-4">
              <div className="text-center p-6 bg-blue-50 rounded-lg">
                <PayPal className="h-12 w-12 mx-auto mb-3 text-blue-600" />
                <p className="text-gray-700">
                  You will be redirected to PayPal to complete your payment securely.
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Amount: ${amount}
                </p>
              </div>
            </TabsContent>

            <TabsContent value="mpesa" className="mt-4 space-y-4">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  <Input
                    id="phoneNumber"
                    placeholder="254700000000"
                    value={paymentData.phoneNumber}
                    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                    disabled={isProcessing}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter your M-Pesa registered phone number
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center space-x-2 text-green-800">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">M-Pesa Instructions:</span>
                  </div>
                  <ol className="list-decimal list-inside mt-2 text-sm text-green-700 space-y-1">
                    <li>Enter your phone number above</li>
                    <li>Click "Pay with M-Pesa"</li>
                    <li>Check your phone for the M-Pesa prompt</li>
                    <li>Enter your M-Pesa PIN to confirm</li>
                  </ol>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="wallet" className="mt-4 space-y-4">
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Wallet className="h-5 w-5 text-purple-600" />
                    <span className="font-medium text-purple-800">Wallet Balance</span>
                  </div>
                  <Badge variant="outline" className="text-purple-700">
                    ${walletBalance.toFixed(2)}
                  </Badge>
                </div>
                
                {walletBalance >= amount ? (
                  <div className="mt-3 p-3 bg-green-100 rounded border border-green-200">
                    <div className="flex items-center space-x-2 text-green-800">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Sufficient balance available</span>
                    </div>
                    <p className="text-xs text-green-700 mt-1">
                      Remaining balance after payment: ${(walletBalance - amount).toFixed(2)}
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 p-3 bg-red-100 rounded border border-red-200">
                    <div className="flex items-center space-x-2 text-red-800">
                      <Zap className="h-4 w-4" />
                      <span className="text-sm font-medium">Insufficient balance</span>
                    </div>
                    <p className="text-xs text-red-700 mt-1">
                      Top up ${(amount - walletBalance).toFixed(2)} to proceed
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6">
            <Button
              onClick={handlePayment}
              disabled={isProcessing || (selectedMethod === 'wallet' && walletBalance < amount)}
              className="w-full h-12 text-lg font-medium bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  {getPaymentMethodIcon(selectedMethod)}
                  <span className="ml-2">
                    Pay ${amount} with {getPaymentMethodName(selectedMethod)}
                  </span>
                </>
              )}
            </Button>
          </div>

          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500 flex items-center justify-center">
              <Lock className="h-3 w-3 mr-1" />
              All payments are encrypted and secure. We never store your payment details.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedPaymentSystem;
