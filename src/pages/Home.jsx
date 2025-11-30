import React, { useState } from 'react';
import { ArrowRight, Check, X, Upload, Camera } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Home() {
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [customerEmail, setCustomerEmail] = useState('');

  const documentTypes = [
    { id: 'passport', label: 'Passport' },
    { id: 'driving-licence', label: 'Driving Licence' },
    { id: 'oyster-card', label: 'Oyster Card' },
    { id: 'travel-cards', label: 'Travel Cards' },
    { id: 'student-id', label: 'Student ID' },
    { id: 'rail-cards', label: 'Rail Cards' },
    { id: 'visa', label: 'Visa' },
    { id: 'other', label: 'Other' },
  ];

  const govResources = [
    { label: 'HMPO', sublabel: 'Passport Photos', link: 'https://www.gov.uk/photos-for-passports' },
    { label: 'DVLA', sublabel: 'Licence Photos', link: 'https://www.gov.uk/renew-driving-licence' },
    { label: 'BADGE', sublabel: 'Blue Badge', link: 'https://www.gov.uk/apply-blue-badge' },
    { label: 'GOV', sublabel: 'HMPO Main', link: 'https://www.gov.uk/government/organisations/hm-passport-office' },
  ];

  const handleDocumentSelect = (docId) => {
    setSelectedDoc(docId);
    setShowPhotoModal(true);
  };

  const handleQuickSelect = (docType) => {
    setSelectedDoc(docType);
    setShowPhotoModal(true);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <span className="text-blue-600 font-semibold text-lg">Get digital photo code</span>
          <nav className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <a href="#services" className="hover:text-gray-900">Services</a>
            <a href="#pricing" className="hover:text-gray-900">Pricing</a>
            <a href="#location" className="hover:text-gray-900">Locations</a>
            <button 
              onClick={() => setShowPhotoModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Make Photo Online
            </button>
          </nav>
          {/* Mobile menu button */}
          <button 
            onClick={() => setShowPhotoModal(true)}
            className="md:hidden bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium"
          >
            Make Photo
          </button>
        </div>
      </header>

      {/* Hero Section - Blue Background */}
      <section id="services" className="bg-blue-600 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-center mb-2">
            UK HMPO Compliant Passport Photos
          </h1>
          <p className="text-center text-blue-100 mb-8">
            4.4/5 • 2,800+ customers • 98% approved
          </p>

          {/* Two Card Layout */}
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Left Card - Pricing */}
            <div className="bg-white rounded-xl p-6 text-gray-900">
              <div className="text-3xl font-bold text-gray-900">£8.88</div>
              <div className="text-gray-500 text-sm mb-2">all UK docs</div>
              <h3 className="font-bold text-lg mb-3">UK Digital ID Code</h3>
              <ul className="space-y-2 text-sm text-gray-600 mb-6">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  HMPO/DVLA compliant
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  All UK documents covered
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  Digital delivery instantly
                </li>
              </ul>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <button 
                  onClick={() => handleQuickSelect('passport')}
                  className="bg-blue-600 text-white py-2.5 rounded-lg font-medium text-sm hover:bg-blue-700 transition"
                >
                  Passport Photos
                </button>
                <button 
                  onClick={() => handleQuickSelect('driving-licence')}
                  className="bg-red-500 text-white py-2.5 rounded-lg font-medium text-sm hover:bg-red-600 transition"
                >
                  Driving Licence
                </button>
                <button 
                  onClick={() => handleQuickSelect('oyster-card')}
                  className="bg-emerald-500 text-white py-2.5 rounded-lg font-medium text-sm hover:bg-emerald-600 transition"
                >
                  Oyster Card
                </button>
                <button 
                  onClick={() => handleQuickSelect('blue-badge')}
                  className="bg-blue-500 text-white py-2.5 rounded-lg font-medium text-sm hover:bg-blue-600 transition"
                >
                  Blue Badge / ID
                </button>
              </div>
              <button 
                onClick={() => setShowPhotoModal(true)}
                className="w-full bg-emerald-500 text-white py-3 rounded-lg font-bold hover:bg-emerald-600 transition"
              >
                Choose UK Digital ID
              </button>
            </div>

            {/* Right Card - Gov Resources */}
            <div className="bg-white rounded-xl p-6 text-gray-900">
              <h3 className="font-bold text-lg mb-4">UK Government Resources</h3>
              <div className="space-y-3">
                {govResources.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition"
                  >
                    <div>
                      <div className="font-semibold text-gray-900">{item.label}</div>
                      <div className="text-sm text-gray-500">{item.sublabel}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Document Selector Section */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Get Started with Your Document</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {documentTypes.map((doc) => (
              <button
                key={doc.id}
                onClick={() => handleDocumentSelect(doc.id)}
                className={`px-5 py-2.5 border rounded-lg text-sm font-medium transition ${
                  selectedDoc === doc.id 
                    ? 'border-blue-500 bg-blue-50 text-blue-600' 
                    : 'border-gray-300 text-gray-700 hover:border-blue-500 hover:text-blue-600'
                }`}
              >
                {doc.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing & Location Section */}
      <section id="pricing" className="py-8 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
          {/* Pricing Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="font-bold text-lg mb-1">£8.88 single country</div>
            <p className="text-gray-500 text-sm mb-4">Single Country — UK or any country</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowPhotoModal(true)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:border-blue-500 hover:bg-blue-50 transition"
              >
                Select Country
              </button>
              <button 
                onClick={() => setShowPhotoModal(true)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:border-blue-500 hover:bg-blue-50 transition"
              >
                Choose Multi-Country
              </button>
            </div>
          </div>

          {/* Location Card */}
          <div id="location" className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="font-bold text-lg mb-3">Location</h3>
            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <p><span className="font-medium text-gray-900">Email:</span> wallington.cameras@yahoo.com</p>
              <p><span className="font-medium text-gray-900">Hours:</span> Check for availability</p>
              <p>
                <span className="font-medium text-gray-900">Directions:</span>{' '}
                <a 
                  href="https://maps.google.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Open in Google Maps →
                </a>
              </p>
            </div>
            <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center border">
              <img 
                src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=https://photocode.online"
                alt="QR Code"
                className="w-28 h-28"
              />
            </div>
            <p className="text-xs text-gray-400 mt-2">QR Code</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center text-white">
          <h2 className="text-2xl font-bold mb-3">Ready to Get Your Photos?</h2>
          <p className="text-blue-100 mb-6">
            Don't wait in long lines at the post office. Get professional passport photos in minutes.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button 
              onClick={() => setShowPhotoModal(true)}
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
            >
              Create Photos Online
            </button>
            <a 
              href="#location"
              className="bg-blue-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-400 transition border border-white/30"
            >
              Find a Location
            </a>
          </div>
          <p className="text-blue-200 text-sm mt-4">
            Questions? Call us at wallington.cameras@yahoo.com
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <h4 className="text-white font-bold mb-3">Get Digital Photo Code</h4>
            <p className="text-sm text-gray-400">
              We specialize in secure digital photo processing with complete privacy protection.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Privacy & Security</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>Secure Photo Processing</li>
              <li>Auto-Delete After Delivery</li>
              <li>GDPR Compliant</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Contact</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>wallington.cameras@yahoo.com</li>
              <li>www.photocode.online</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Legal</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
          © 2024 Get digital photo code. All rights reserved.
        </div>
      </footer>

      {/* Photo Upload Modal */}
      <Dialog open={showPhotoModal} onOpenChange={setShowPhotoModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Your Photo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Document Type</label>
              <select 
                value={selectedDoc || ''} 
                onChange={(e) => setSelectedDoc(e.target.value)}
                className="w-full mt-1 p-2 border border-gray-300 rounded-lg"
              >
                <option value="">Select document type</option>
                {documentTypes.map((doc) => (
                  <option key={doc.id} value={doc.id}>{doc.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Your Email</label>
              <Input 
                type="email" 
                placeholder="email@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 transition cursor-pointer">
              <Upload className="w-10 h-10 mx-auto text-gray-400 mb-3" />
              <p className="text-gray-600 font-medium">Click to upload photo</p>
              <p className="text-sm text-gray-400 mt-1">or drag and drop</p>
              <p className="text-xs text-gray-400 mt-2">JPG, PNG up to 10MB</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 gap-2">
                <Camera className="w-4 h-4" />
                Take Photo
              </Button>
              <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
                Upload & Process
              </Button>
            </div>
            <p className="text-xs text-gray-500 text-center">
              £8.88 - You'll receive your digital code via email
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}