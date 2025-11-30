import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Camera, BarChart3, Upload, Image, ArrowLeft, Users, CheckCircle, XCircle, CreditCard, Loader2, AlertTriangle, RefreshCw, Copy, Download, Mail, CheckCircle2 } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [customerEmail, setCustomerEmail] = useState('');
  const [documentType, setDocumentType] = useState('uk-passport');
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  // Photo validation state
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [validatedPhotoUrl, setValidatedPhotoUrl] = useState(null);
  const [photoUuid, setPhotoUuid] = useState(null);
  const [finalPhotoCode, setFinalPhotoCode] = useState(null);
  const [finalPhotoUrl, setFinalPhotoUrl] = useState(null);

  // Fetch orders
  const { data: orders = [], isLoading: ordersLoading, refetch: refetchOrders } = useQuery({
    queryKey: ['photoOrders'],
    queryFn: () => base44.entities.PhotoOrder.list('-created_date', 1000),
  });

  // Calculate stats
  const today = new Date().toDateString();
  const todayOrders = orders.filter(o => new Date(o.created_date).toDateString() === today);
  const todayApproved = todayOrders.filter(o => o.ai_status === 'approved').length;
  const todayRejected = todayOrders.filter(o => o.ai_status === 'rejected').length;
  const todayRevenue = todayOrders.reduce((sum, o) => sum + (o.amount_paid || 0), 0);

  const totalCustomers = orders.length;
  const totalApproved = orders.filter(o => o.ai_status === 'approved').length;
  const totalRejected = orders.filter(o => o.ai_status === 'rejected').length;
  const totalRevenue = orders.reduce((sum, o) => sum + (o.amount_paid || 0), 0);
  const approvalRate = totalCustomers > 0 ? ((totalApproved / totalCustomers) * 100).toFixed(1) : 0;
  const rejectionRate = totalCustomers > 0 ? ((totalRejected / totalCustomers) * 100).toFixed(1) : 0;
  const avgPerCustomer = totalCustomers > 0 ? (totalRevenue / totalCustomers).toFixed(2) : 0;

  const handleLogout = () => {
    base44.auth.logout();
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setAnalysisResult(null);
            setValidatedPhotoUrl(null);
            setPhotoUuid(null);
          }
        };

        const handleDrop = (e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setAnalysisResult(null);
            setValidatedPhotoUrl(null);
            setPhotoUuid(null);
          }
        };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleAnalyzePhoto = async () => {
    if (!selectedFile) {
      toast.error('Please select a photo first');
      return;
    }

    setAnalyzing(true);
    setAnalysisResult(null);

    try {
      const imageBase64 = await convertToBase64(selectedFile);
      
      const response = await base44.functions.invoke('processIdPhoto', {
        imageBase64,
        specCode: documentType
      });

      const result = response.data;
                setAnalysisResult(result);

                if (result.idPhotoUrl && result.photoUuid) {
                  setValidatedPhotoUrl(result.idPhotoUrl);
                  setPhotoUuid(result.photoUuid);
                }

      if (result.issues && result.issues.length > 0) {
        toast.warning(`Photo has ${result.issues.length} issue(s) detected`);
      } else {
        toast.success('Photo passed all checks!');
      }
      } catch (error) {
      const errorMsg = error.response?.data?.error || error.response?.data?.details?.message || error.message;
      const errorDetails = error.response?.data?.details ? JSON.stringify(error.response.data.details) : '';
      console.error('Analysis error:', errorMsg, errorDetails);
      toast.error('Failed to analyze photo: ' + errorMsg);
      setAnalysisResult({ error: errorMsg, details: errorDetails });
      } finally {
      setAnalyzing(false);
    }
  };

  // Photo code is a short URL like: idf.oto/netP53WG - DO NOT modify it!
  const formatPhotoCode = (code) => {
    if (!code) return '-';
    // Return the code exactly as received from IdPhoto.AI API
    // The code is a short URL that the government website uses to retrieve the photo
    return code;
  };

  const getIssueDescription = (issueCode) => {
    const issueMap = {
      'ISSUE_FACE_NOT_FOUND': 'No face detected in the photo',
      'ISSUE_FACE_LIGHT_NOT_BALANCE': 'Uneven lighting on face',
      'ISSUE_FACE_BRIGHTNESS_BAD': 'Poor brightness/quality',
      'ISSUE_PHOTO_SHARPNESS_BAD': 'Photo is blurry or not sharp',
      'ISSUE_EYEGLASSES_NOT_ALLOWED': 'Eyeglasses detected (not allowed)',
      'ISSUE_SUNGLASSES_NOT_ALLOWED': 'Sunglasses detected (not allowed)',
      'ISSUE_HAT_NOT_ALLOWED': 'Hat/head covering detected',
      'ISSUE_MASK_NOT_ALLOWED': 'Face mask detected',
      'ISSUE_EXPRESSION_NOT_NEUTRAL': 'Expression is not neutral',
      'ISSUE_BOTTOM_NOT_FULL': 'Insufficient lower body area',
      'ISSUE_LEFT_NOT_FULL': 'Insufficient left shoulder area',
      'ISSUE_RIGHT_NOT_FULL': 'Insufficient right shoulder area',
      'ISSUE_HEAD_YAW_OVER_THRESHOLD': 'Head turned too far left/right',
      'ISSUE_HEAD_PITCH_OVER_THRESHOLD': 'Head tilted too far up/down',
      'ISSUE_NOT_IN_COLOR': 'Photo is not in color',
    };
    return issueMap[issueCode] || issueCode;
  };

  const handleProcessPhoto = async () => {
    if (!analysisResult || !validatedPhotoUrl || !photoUuid) {
      toast.error('Please analyze the photo first');
      return;
    }

    setUploading(true);
    try {
      // Step 1: Upload original file
      console.log('Step 1: Uploading original file...');
      const { file_url: original_photo_url } = await base44.integrations.Core.UploadFile({ file: selectedFile });
      console.log('Step 1 complete. Original URL:', original_photo_url);

      // Step 2: Remove watermark and get final photo + code
      console.log('Step 2: Calling removeIdPhotoWatermark with photoUuid:', photoUuid);
      const { data: resultData } = await base44.functions.invoke('removeIdPhotoWatermark', { photoUuid });
      console.log('Step 2 complete. Result:', resultData);

      const processed_photo_url = resultData?.idPhotoUrl;
      const photoCode = resultData?.idPhotoCode || analysisResult.idPhotoCode;

      console.log('Processed photo URL:', processed_photo_url);
      console.log('Photo code:', photoCode);

      if (!photoCode) {
        toast.error('No photo code received from API. Check console for details.');
        console.error('Missing photo code. resultData:', resultData, 'analysisResult:', analysisResult);
        return;
      }

      if (!processed_photo_url) {
        toast.error('No processed photo URL received. Check console for details.');
        console.error('Missing processed_photo_url. resultData:', resultData);
        return;
      }

      // Step 3: Create order record
      console.log('Step 3: Creating PhotoOrder...');
      await base44.entities.PhotoOrder.create({
        customer_email: customerEmail || 'walk-in@store.local',
        document_type: documentType,
        original_photo_url,
        processed_photo_url,
        digital_code: photoCode,
        issues_detected: analysisResult.issues || [],
        ai_status: 'approved',
        payment_status: 'bypassed',
        admin_bypass: true,
        amount_paid: 8.88,
      });
      console.log('Step 3 complete. Order created.');

      // Step 4: Set final state to show success screen
      console.log('Step 4: Setting final state...');
      setFinalPhotoCode(photoCode);
      setFinalPhotoUrl(processed_photo_url);
      console.log('Final state set. finalPhotoCode:', photoCode, 'finalPhotoUrl:', processed_photo_url);
      
      toast.success('Photo approved and code generated!');
      queryClient.invalidateQueries({ queryKey: ['photoOrders'] });
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message || 'Unknown error';
      const errorDetails = error.response?.data ? JSON.stringify(error.response.data) : '';
      console.error('handleProcessPhoto error:', errorMsg, errorDetails, error);
      toast.error('Failed to process photo: ' + errorMsg);
    } finally {
      setUploading(false);
    }
  };

  const handleCopyCode = () => {
    console.log('handleCopyCode called. finalPhotoCode:', finalPhotoCode);
    if (finalPhotoCode) {
      const formattedCode = formatPhotoCode(finalPhotoCode);
      navigator.clipboard.writeText(formattedCode);
      toast.success('Code copied to clipboard!');
    } else {
      toast.error('No code available to copy');
      console.error('handleCopyCode: finalPhotoCode is empty or null');
    }
  };

  const handleEmailCode = async () => {
    if (!finalPhotoCode || !customerEmail || customerEmail === 'walk-in@store.local') {
      toast.error('Cannot email code: missing photo code or valid customer email');
      return;
    }

    try {
      await base44.integrations.Core.SendEmail({
        to: customerEmail,
        subject: 'Your UK Digital Photo Code',
        body: `Your UK Digital Photo Code is: ${finalPhotoCode}\n\nYou can use this code for your UK Passport application.\n\nValid for 30 days from date of purchase.\n\nThank you!`,
      });
      toast.success('Email sent successfully!');
    } catch (error) {
      console.error('Email sending failed:', error);
      toast.error('Failed to send email. Please try again.');
    }
  };

  const handleDownloadPhoto = async () => {
    console.log('handleDownloadPhoto called. finalPhotoUrl:', finalPhotoUrl);
    if (finalPhotoUrl) {
      try {
        // Fetch the image and create a blob for download
        const response = await fetch(finalPhotoUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `id-photo-${customerEmail || 'customer'}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        toast.success('Photo downloaded!');
      } catch (error) {
        console.error('Download error:', error);
        // Fallback: open in new tab
        window.open(finalPhotoUrl, '_blank');
        toast.success('Photo opened in new tab');
      }
    } else {
      toast.error('No photo available to download');
      console.error('handleDownloadPhoto: finalPhotoUrl is empty or null');
    }
  };

  const handleNewPhoto = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setCustomerEmail('');
    setAnalysisResult(null);
    setValidatedPhotoUrl(null);
    setPhotoUuid(null);
    setFinalPhotoCode(null);
    setFinalPhotoUrl(null);
  };

  const handleDownload4x6 = async () => {
    if (!finalPhotoUrl) {
      toast.error('No photo available');
      return;
    }

    try {
      // Create a canvas for 4x6 inch at 300 DPI = 1200x1800 pixels
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 1800;
      const ctx = canvas.getContext('2d');

      // Fill white background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 1200, 1800);

      // Load the image
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = finalPhotoUrl;
      });

      // Calculate photo size (35x45mm at 300 DPI ≈ 413x531 pixels)
      // With some padding, place 2x2 grid centered
      const photoWidth = 450;
      const photoHeight = 580;
      const gapX = 50;
      const gapY = 50;
      const startX = (1200 - (photoWidth * 2 + gapX)) / 2;
      const startY = (1800 - (photoHeight * 2 + gapY)) / 2;

      // Draw 4 photos in 2x2 grid
      ctx.drawImage(img, startX, startY, photoWidth, photoHeight);
      ctx.drawImage(img, startX + photoWidth + gapX, startY, photoWidth, photoHeight);
      ctx.drawImage(img, startX, startY + photoHeight + gapY, photoWidth, photoHeight);
      ctx.drawImage(img, startX + photoWidth + gapX, startY + photoHeight + gapY, photoWidth, photoHeight);

      // Download
      const link = document.createElement('a');
      link.download = `passport-photos-4x6-${customerEmail || 'customer'}.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('4x6 photo sheet downloaded!');
    } catch (error) {
      console.error('4x6 download error:', error);
      toast.error('Failed to create 4x6 layout');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-500">wallington.cameras@yahoo.com</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link 
              to={createPageUrl('Home')} 
              className="text-gray-600 hover:text-gray-900 text-sm font-medium"
            >
              View Site
            </Link>
            <button 
              onClick={handleLogout}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <nav className="flex gap-8">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-4 text-sm font-medium flex items-center gap-2 border-b-2 -mb-px ${
              activeTab === 'dashboard' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('process')}
            className={`py-4 text-sm font-medium flex items-center gap-2 border-b-2 -mb-px ${
              activeTab === 'process' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Upload className="w-4 h-4" />
            Process Customer Photo
          </button>
          <button
            onClick={() => setActiveTab('codes')}
            className={`py-4 text-sm font-medium flex items-center gap-2 border-b-2 -mb-px ${
              activeTab === 'codes' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Image className="w-4 h-4" />
            Photo Codes
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="p-6 max-w-6xl mx-auto">
        {activeTab === 'dashboard' && (
          <>
            {/* Today's Activity */}
            <h2 className="text-xl font-bold text-gray-900 mb-4">Today's Activity</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {/* Customers Today */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-5 h-5 text-gray-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900">{todayOrders.length}</div>
                <div className="text-sm text-gray-500">Customers Today</div>
              </div>

              {/* Approved Today */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center mb-4">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900">{todayApproved}</div>
                <div className="text-sm text-gray-500">Approved Today</div>
              </div>

              {/* Rejected Today */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center mb-4">
                  <XCircle className="w-5 h-5 text-red-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900">{todayRejected}</div>
                <div className="text-sm text-gray-500">Rejected Today</div>
              </div>

              {/* Revenue Today */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center mb-4">
                  <CreditCard className="w-5 h-5 text-purple-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900">£{todayRevenue.toFixed(2)}</div>
                <div className="text-sm text-gray-500">Revenue Today</div>
              </div>
            </div>

            {/* All Time Statistics */}
            <h2 className="text-xl font-bold text-gray-900 mb-4">All Time Statistics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {/* Total Customers */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-5 h-5 text-gray-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900">{totalCustomers}</div>
                <div className="text-sm text-gray-500">Total Customers</div>
                <div className="text-xs text-gray-400 mt-1">Since launch</div>
              </div>

              {/* Total Approved */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center mb-4">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900">{totalApproved}</div>
                <div className="text-sm text-gray-500">Total Approved</div>
                <div className="text-xs text-green-600 mt-1">{approvalRate}% approval rate</div>
              </div>

              {/* Total Rejected */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center mb-4">
                  <XCircle className="w-5 h-5 text-red-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900">{totalRejected}</div>
                <div className="text-sm text-gray-500">Total Rejected</div>
                <div className="text-xs text-gray-400 mt-1">{rejectionRate}% rejection rate</div>
              </div>

              {/* Total Revenue */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center mb-4">
                  <CreditCard className="w-5 h-5 text-purple-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900">£{totalRevenue.toFixed(2)}</div>
                <div className="text-sm text-gray-500">Total Revenue</div>
                <div className="text-xs text-gray-400 mt-1">Avg £{avgPerCustomer} per customer</div>
              </div>
            </div>

            {/* Admin Quick Actions */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Admin Quick Actions</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <button
                  onClick={() => setActiveTab('process')}
                  className="bg-green-600 hover:bg-green-700 text-white rounded-xl p-6 text-left transition"
                >
                  <Upload className="w-6 h-6 mb-3" />
                  <div className="font-bold text-lg">Process Customer Photo</div>
                  <div className="text-green-100 text-sm">Upload and process photos - No payment required</div>
                </button>
                <Link
                  to={createPageUrl('Home')}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-6 text-left transition block"
                >
                  <ArrowLeft className="w-6 h-6 mb-3" />
                  <div className="font-bold text-lg">View Customer Site</div>
                  <div className="text-blue-100 text-sm">See the site as customers do</div>
                </Link>
              </div>
            </div>
          </>
        )}

        {activeTab === 'process' && (
          <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Process Customer Photo</h2>
            
            {/* Success State - Show after approval */}
            {finalPhotoCode && (
              <div className="space-y-6">
                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 text-center">
                  <CheckCircle className="w-12 h-12 mx-auto text-green-600 mb-4" />
                  <h3 className="text-xl font-bold text-green-800 mb-2">Photo Approved!</h3>
                  <p className="text-green-600 mb-4">Digital code generated successfully</p>

                  {/* Photo Code Display in Boxes */}
                  <div className="bg-white rounded-lg p-6 border border-green-300 mb-6">
                    <p className="text-sm text-gray-500 mb-4">UK Digital Photo Code</p>

                    {/* Code in styled boxes like gov.uk format */}
                    {(() => {
                      const code = finalPhotoCode || '';
                      const parts = code.split('/');
                      const domainParts = (parts[0] || '').split('.');
                      const part1 = domainParts[0] || '';
                      const part2 = domainParts[1] || '';
                      const part3 = parts[1] || '';

                      return (
                        <div className="flex items-center justify-center gap-1 mb-4">
                          <div className="border-2 border-gray-800 px-4 py-3 min-w-[80px] bg-white">
                            <span className="font-mono text-xl font-bold text-gray-900">{part1}</span>
                          </div>
                          <span className="text-2xl font-bold text-gray-800">.</span>
                          <div className="border-2 border-gray-800 px-4 py-3 min-w-[60px] bg-white">
                            <span className="font-mono text-xl font-bold text-gray-900">{part2}</span>
                          </div>
                          <span className="text-2xl font-bold text-gray-800">/</span>
                          <div className="border-2 border-gray-800 px-4 py-3 min-w-[100px] bg-white">
                            <span className="font-mono text-xl font-bold text-gray-900">{part3}</span>
                          </div>
                        </div>
                      );
                    })()}

                    <Button 
                      onClick={handleCopyCode}
                      className="bg-blue-600 hover:bg-blue-700 text-white gap-2 px-8"
                    >
                      <Copy className="w-4 h-4" />
                      Copy Code
                    </Button>
                    {customerEmail && customerEmail !== 'walk-in@store.local' && (
                      <Button 
                        onClick={handleEmailCode}
                        className="bg-green-600 hover:bg-green-700 text-white gap-2 px-8"
                      >
                        <Mail className="w-4 h-4" />
                        Email Code
                      </Button>
                    )}
                  </div>

                  {/* Desktop Layout: QR Code and Photo side by side */}
                  <div className="flex items-center justify-center gap-8 mt-6">
                    {/* QR Code */}
                    {finalPhotoCode && (
                      <div className="flex flex-col items-center">
                        <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(finalPhotoCode)}`}
                          alt="QR Code"
                          className="border border-gray-200 rounded"
                        />
                        <p className="text-xs text-gray-500 mt-2">Scan to verify</p>
                      </div>
                    )}

                    {/* Photo Preview - Single photo */}
                    {finalPhotoUrl && (
                      <div className="flex flex-col items-center">
                        <img src={finalPhotoUrl} alt="ID Photo" className="w-28 h-36 object-cover rounded border-2 border-gray-300 shadow-sm" />
                        <p className="text-xs text-gray-500 mt-2">Passport Photo</p>
                      </div>
                    )}
                  </div>

                  {/* Validity Messages */}
                  <div className="mt-6 space-y-1">
                    <p className="text-sm text-gray-600 flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600" /> Valid for 30 days from date of purchase
                    </p>
                    <p className="text-sm text-green-600 font-medium flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> Ready to use for UK Passport application
                    </p>
                  </div>

                  {/* Download Buttons */}
                  <div className="flex flex-wrap gap-4 justify-center mt-6">
                    <Button 
                      onClick={handleDownloadPhoto}
                      className="bg-green-600 hover:bg-green-700 gap-2 px-6"
                    >
                      <Download className="w-4 h-4" />
                      Download Photo
                    </Button>
                    <Button 
                      onClick={handleDownload4x6}
                      className="bg-purple-600 hover:bg-purple-700 gap-2 px-6"
                    >
                      <Download className="w-4 h-4" />
                      Download 4x6 (4 Photos)
                    </Button>
                  </div>

                  <div className="flex justify-center mt-5">
                    <Button 
                      onClick={handleNewPhoto}
                      variant="outline"
                      className="gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Process Another Photo
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Normal processing UI */}
            {!finalPhotoCode && (
            <div className="grid md:grid-cols-2 gap-8">
              {/* Left Column - Upload */}
              <div>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Customer Email</label>
                    <Input 
                      type="email" 
                      placeholder="customer@example.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Document Type</label>
                    <select 
                      value={documentType}
                      onChange={(e) => {
                        setDocumentType(e.target.value);
                        setAnalysisResult(null);
                        setValidatedPhotoUrl(null);
                      }}
                      className="w-full mt-1 p-2 border border-gray-300 rounded-lg"
                    >
                      <option value="uk-passport">UK Passport</option>
                      <option value="uk-driving-licence">UK Driving Licence</option>
                      <option value="uk-oyster">Oyster Card</option>
                      <option value="uk-railcard">Railcard</option>
                      <option value="uk-student-id">Student ID</option>
                      <option value="uk-blue-badge">Blue Badge</option>
                    </select>
                  </div>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="image/*"
                  className="hidden"
                />
                
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 transition"
                >
                  {previewUrl ? (
                    <div>
                      <img src={previewUrl} alt="Preview" className="max-h-40 mx-auto rounded-lg mb-3" />
                      <p className="text-sm text-gray-500">{selectedFile?.name}</p>
                      <p className="text-xs text-blue-600 mt-2">Click to change photo</p>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-10 h-10 mx-auto text-gray-400 mb-3" />
                      <p className="text-gray-600 font-medium mb-1">Drag and drop a photo here</p>
                      <p className="text-sm text-gray-400">or click to browse</p>
                    </>
                  )}
                </div>

                {/* Analyze Button */}
                <Button 
                  onClick={handleAnalyzePhoto}
                  disabled={analyzing || !selectedFile}
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Analyzing Photo...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Analyze Photo
                    </>
                  )}
                </Button>
              </div>

              {/* Right Column - Analysis Results */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Analysis Results</h3>
                
                {!analysisResult && !analyzing && (
                  <div className="bg-gray-50 rounded-xl p-8 text-center border border-gray-200">
                    <Camera className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">Upload a photo and click "Analyze Photo" to check compliance</p>
                  </div>
                )}

                {analyzing && (
                  <div className="bg-blue-50 rounded-xl p-8 text-center border border-blue-200">
                    <Loader2 className="w-12 h-12 mx-auto text-blue-500 mb-3 animate-spin" />
                    <p className="text-blue-700 font-medium">Analyzing photo...</p>
                    <p className="text-blue-600 text-sm">Checking compliance with {documentType.replace(/-/g, ' ')}</p>
                  </div>
                )}

                {analysisResult && !analyzing && (
                  <div className="space-y-4">
                    {/* Processed Photo Preview */}
                    {validatedPhotoUrl && (
                      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                        <p className="text-xs font-medium text-gray-500 mb-2">Processed ID Photo</p>
                        <img src={validatedPhotoUrl} alt="Processed" className="max-h-40 mx-auto rounded-lg" />
                      </div>
                    )}

                    {/* Digital Code */}
                    {analysisResult.idPhotoCode && (
                      <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                        <p className="text-xs font-medium text-green-700 mb-1">Digital Photo Code</p>
                        <p className="font-mono text-xl font-bold text-green-800 tracking-wider mb-3">{formatPhotoCode(analysisResult.idPhotoCode)}</p>
                        <div className="flex gap-2">
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              navigator.clipboard.writeText(formatPhotoCode(analysisResult.idPhotoCode));
                              toast.success('Code copied!');
                            }}
                            className="gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            Copy Code
                          </Button>
                          {validatedPhotoUrl && (
                            <Button 
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                window.open(validatedPhotoUrl, '_blank');
                              }}
                              className="gap-1"
                            >
                              <Download className="w-3 h-3" />
                              Download Preview
                            </Button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Issues */}
                    {analysisResult.issues && analysisResult.issues.length > 0 ? (
                      <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
                        <div className="flex items-center gap-2 mb-3">
                          <AlertTriangle className="w-5 h-5 text-yellow-600" />
                          <p className="font-medium text-yellow-800">Issues Detected ({analysisResult.issues.length})</p>
                        </div>
                        <ul className="space-y-2">
                          {analysisResult.issues.map((issue, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm text-yellow-700">
                              <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                              <span>{getIssueDescription(issue)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : analysisResult.idPhotoUrl ? (
                      <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <p className="font-medium text-green-800">Photo Passed All Checks!</p>
                        </div>
                      </div>
                    ) : null}

                    {analysisResult.error && (
                      <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                        <div className="flex items-center gap-2">
                          <XCircle className="w-5 h-5 text-red-600" />
                          <p className="font-medium text-red-800">Analysis Failed</p>
                        </div>
                        <p className="text-sm text-red-600 mt-1">{analysisResult.error}</p>
                        {analysisResult.details && (
                          <p className="text-xs text-red-500 mt-2 font-mono break-all">{analysisResult.details}</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Approve Button */}
                {analysisResult && validatedPhotoUrl && (
                  <Button 
                    onClick={handleProcessPhoto}
                    disabled={uploading}
                    className="w-full mt-4 bg-green-600 hover:bg-green-700"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve & Generate Code
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
            )}
          </div>
        )}

        {activeTab === 'codes' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Photo Codes</h2>
            {ordersLoading ? (
              <div className="text-center py-12 text-gray-500">Loading...</div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12 text-gray-500">No photo codes yet</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left p-3 font-medium">Date</th>
                      <th className="text-left p-3 font-medium">Customer</th>
                      <th className="text-left p-3 font-medium">Document</th>
                      <th className="text-left p-3 font-medium">Status</th>
                      <th className="text-left p-3 font-medium">Code</th>
                      <th className="text-left p-3 font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="p-3 text-gray-500">
                          {order.created_date ? new Date(order.created_date).toLocaleDateString('en-GB') : '-'}
                        </td>
                        <td className="p-3">{order.customer_email}</td>
                        <td className="p-3 capitalize">{order.document_type?.replace(/-/g, ' ')}</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            order.ai_status === 'approved' ? 'bg-green-100 text-green-800' :
                            order.ai_status === 'rejected' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {order.ai_status}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-xs">{formatPhotoCode(order.digital_code)}</td>
                        <td className="p-3">£{order.amount_paid?.toFixed(2) || '0.00'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}