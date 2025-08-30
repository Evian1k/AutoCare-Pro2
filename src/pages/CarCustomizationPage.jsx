import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { ArrowLeft, Palette, Car, Save, Send, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';

const CarCustomizationPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const mountRef = useRef(null);
  const [customization, setCustomization] = useState({
    paint: '#ff0000',
    rims: 'standard',
    bodyKit: 'none',
    stickers: [],
    interior: 'black'
  });



  const paintColors = [
    { name: 'Classic Red', value: '#ff0000' },
    { name: 'Midnight Blue', value: '#000080' },
    { name: 'Forest Green', value: '#228B22' },
    { name: 'Sunset Orange', value: '#FF8C00' },
    { name: 'Pearl White', value: '#F5F5F5' },
    { name: 'Matte Black', value: '#2F2F2F' },
    { name: 'Electric Yellow', value: '#FFFF00' },
    { name: 'Hot Pink', value: '#FF69B4' }
  ];

  const rimStyles = [
    { name: 'Standard', value: 'standard', price: 0 },
    { name: 'Sport', value: 'sport', price: 500 },
    { name: 'Luxury', value: 'luxury', price: 800 },
    { name: 'Off-road', value: 'offroad', price: 600 }
  ];

  const bodyKits = [
    { name: 'None', value: 'none', price: 0 },
    { name: 'Sport Kit', value: 'sport', price: 1200 },
    { name: 'Wide Body', value: 'widebody', price: 2000 },
    { name: 'GT Kit', value: 'gt', price: 1500 }
  ];

  const stickerOptions = [
    { name: 'Racing Stripes', value: 'stripes', price: 200 },
    { name: 'Flames', value: 'flames', price: 150 },
    { name: 'Skull', value: 'skull', price: 100 },
    { name: 'Lightning', value: 'lightning', price: 180 }
  ];

  const interiorColors = [
    { name: 'Black', value: 'black', price: 0 },
    { name: 'Tan', value: 'tan', price: 300 },
    { name: 'Red', value: 'red', price: 400 },
    { name: 'Blue', value: 'blue', price: 350 }
  ];

  const handleCustomizationChange = (key, value) => {
    setCustomization(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const addSticker = (stickerType) => {
    if (!customization.stickers.includes(stickerType)) {
      setCustomization(prev => ({
        ...prev,
        stickers: [...prev.stickers, stickerType]
      }));
    }
  };

  const removeSticker = (stickerType) => {
    setCustomization(prev => ({
      ...prev,
      stickers: prev.stickers.filter(s => s !== stickerType)
    }));
  };

  const calculateTotalPrice = () => {
    let total = 0;
    
    const selectedRims = rimStyles.find(r => r.value === customization.rims);
    const selectedBodyKit = bodyKits.find(b => b.value === customization.bodyKit);
    const selectedInterior = interiorColors.find(i => i.value === customization.interior);
    
    total += selectedRims?.price || 0;
    total += selectedBodyKit?.price || 0;
    total += selectedInterior?.price || 0;
    
    customization.stickers.forEach(stickerType => {
      const sticker = stickerOptions.find(s => s.value === stickerType);
      total += sticker?.price || 0;
    });
    
    return total;
  };

  const handleSaveDesign = () => {
    const design = {
      id: Date.now().toString(),
      customization,
      totalPrice: calculateTotalPrice(),
      timestamp: new Date().toISOString()
    };
    
    const savedDesigns = JSON.parse(localStorage.getItem('savedCarDesigns') || '[]');
    savedDesigns.push(design);
    localStorage.setItem('savedCarDesigns', JSON.stringify(savedDesigns));
    
    toast({
      title: "Design Saved!",
      description: "Your car design has been saved successfully.",
    });
  };

  const handleSendToGarage = () => {
    const design = {
      customization,
      totalPrice: calculateTotalPrice(),
      timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('pendingGarageDesign', JSON.stringify(design));
    
    toast({
      title: "Design Sent!",
      description: "Your design has been sent to the garage for pricing.",
    });
    
    navigate('/dashboard');
  };

  const resetCustomization = () => {
    setCustomization({
      paint: '#ff0000',
      rims: 'standard',
      bodyKit: 'none',
      stickers: [],
      interior: 'black'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Helmet>
        <title>3D Car Customization - AutoCare Pro</title>
        <meta name="description" content="Design your dream car with our interactive 3D customization tool. Choose colors, rims, body kits, and more!" />
      </Helmet>

      <div className="max-w-7xl mx-auto p-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="hover:bg-gray-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">3D Car Customization</h1>
              <p className="text-gray-600">Design your dream car with our interactive tool</p>
            </div>
          </div>
          
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={resetCustomization}
              className="flex items-center space-x-2"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </Button>
            <Button
              variant="outline"
              onClick={handleSaveDesign}
              className="flex items-center space-x-2"
            >
              <Save className="h-4 w-4" />
              <span>Save Design</span>
            </Button>
            <Button
              onClick={handleSendToGarage}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600"
            >
              <Send className="h-4 w-4" />
              <span>Send to Garage</span>
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="h-[600px]">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Car className="h-5 w-5" />
                  <span>3D Car Preview</span>
                </CardTitle>
                <CardDescription>
                  Rotate the car to see all angles. Changes update in real-time.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div 
                  ref={mountRef} 
                  className="w-full h-[500px] cursor-grab active:cursor-grabbing bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center"
                >
                  <div className="text-center text-gray-500">
                    <Car className="h-24 w-24 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">3D Car Model Loading...</p>
                    <p className="text-sm">Interactive 3D visualization coming soon</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Palette className="h-5 w-5" />
                  <span>Paint Color</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  {paintColors.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => handleCustomizationChange('paint', color.value)}
                      className={`w-12 h-12 rounded-full border-2 transition-all ${
                        customization.paint === color.value 
                          ? 'border-blue-600 scale-110' 
                          : 'border-gray-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rim Style</CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  value={customization.rims}
                  onValueChange={(value) => handleCustomizationChange('rims', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {rimStyles.map((rim) => (
                      <SelectItem key={rim.value} value={rim.value}>
                        <div className="flex items-center justify-between w-full">
                          <span>{rim.name}</span>
                          {rim.price > 0 && (
                            <Badge variant="secondary">+${rim.price}</Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Body Kit</CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  value={customization.bodyKit}
                  onValueChange={(value) => handleCustomizationChange('bodyKit', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {bodyKits.map((kit) => (
                      <SelectItem key={kit.value} value={kit.value}>
                        <div className="flex items-center justify-between w-full">
                          <span>{kit.name}</span>
                          {kit.price > 0 && (
                            <Badge variant="secondary">+${kit.price}</Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stickers & Decals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {stickerOptions.map((sticker) => (
                    <button
                      key={sticker.value}
                      onClick={() => {
                        if (customization.stickers.includes(sticker.value)) {
                          removeSticker(sticker.value);
                        } else {
                          addSticker(sticker.value);
                        }
                      }}
                      className={`p-2 rounded border transition-all ${
                        customization.stickers.includes(sticker.value)
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="text-sm font-medium">{sticker.name}</div>
                      <div className="text-xs text-gray-500">+${sticker.price}</div>
                    </button>
                  ))}
                </div>
                
                {customization.stickers.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm font-medium mb-2">Selected Stickers:</p>
                    <div className="flex flex-wrap gap-2">
                      {customization.stickers.map((sticker) => (
                        <Badge
                          key={sticker}
                          variant="secondary"
                          className="cursor-pointer hover:bg-red-100"
                          onClick={() => removeSticker(sticker)}
                        >
                          {stickerOptions.find(s => s.value === sticker)?.name}
                          <span className="ml-1 text-red-500">×</span>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Interior Color</CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  value={customization.interior}
                  onValueChange={(value) => handleCustomizationChange('interior', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {interiorColors.map((color) => (
                      <SelectItem key={color.value} value={color.value}>
                        <div className="flex items-center justify-between w-full">
                          <span>{color.name}</span>
                          {color.price > 0 && (
                            <Badge variant="secondary">+${color.price}</Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-900">Total Customization Cost</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-900 mb-2">
                  ${calculateTotalPrice().toLocaleString()}
                </div>
                <p className="text-sm text-blue-700">
                  This is an estimate. Final price will be confirmed by the garage.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarCustomizationPage;
