import React from 'react';
import { Star, Check, ArrowRight } from 'lucide-react';

export default function PrintFlyer() {
  const documentTypes = [
    { name: 'Passport', icon: '🛂' },
    { name: 'Driving Licence', icon: '🚗' },
    { name: 'Oyster', icon: '🚇' },
    { name: 'Railcard', icon: '🚆' },
    { name: 'Student ID', icon: '🎓' },
    { name: 'Blue Badge', icon: '♿' },
  ];

  const steps = [
    { num: '1', text: 'Upload a photo' },
    { num: '2', text: 'Photo approved' },
    { num: '3', text: 'Download +' },
    { num: '4', text: 'Done' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-4 print:p-0 print:bg-white">
      {/* A4 Page Container - 210mm x 297mm at screen resolution */}
      <div 
        className="mx-auto bg-white shadow-2xl print:shadow-none"
        style={{ 
          width: '210mm', 
          minHeight: '297mm',
          maxWidth: '100%',
        }}
      >
        {/* Main Content Area */}
        <div className="p-8 space-y-6">
          
          {/* Header / Title */}
          <div className="text-center pt-4">
            <h1 
              className="font-bold tracking-tight"
              style={{ 
                color: '#003087', 
                fontSize: '42px',
                fontFamily: 'Helvetica Neue, Arial, sans-serif',
                letterSpacing: '-0.5px'
              }}
            >
              Get Digital Photo Code
            </h1>
          </div>

          {/* Trust Indicators */}
          <div className="flex items-center justify-center gap-1 text-center">
            <div className="flex items-center gap-0.5">
              {[1,2,3,4].map(i => (
                <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              ))}
              <Star className="w-5 h-5 fill-yellow-400/50 text-yellow-400" />
            </div>
            <span 
              className="ml-2"
              style={{ 
                color: '#1A1A1A', 
                fontSize: '20px',
                fontFamily: 'Helvetica Neue, Arial, sans-serif'
              }}
            >
              4.4/5 · 2,800+ customers
            </span>
          </div>

          {/* 4-Step Process */}
          <div 
            className="grid grid-cols-4 gap-4 py-4 border-y-2"
            style={{ borderColor: '#E5E7EB' }}
          >
            {steps.map((step, idx) => (
              <div key={idx} className="text-center">
                <span 
                  className="font-medium"
                  style={{ 
                    color: '#003087', 
                    fontSize: '18px',
                    fontFamily: 'Helvetica Neue, Arial, sans-serif'
                  }}
                >
                  {step.num}. {step.text}
                </span>
              </div>
            ))}
          </div>

          {/* Pricing Boxes */}
          <div className="grid grid-cols-2 gap-6 py-4">
            {/* Left Price Box */}
            <div 
              className="rounded-xl p-6 text-center"
              style={{ backgroundColor: '#F3F5FF' }}
            >
              <div 
                className="font-bold"
                style={{ 
                  color: '#C8102E', 
                  fontSize: '48px',
                  fontFamily: 'Helvetica Neue, Arial, sans-serif'
                }}
              >
                £8.88
              </div>
              <p className="text-gray-700 mt-2 font-medium">UK Digital ID Code</p>
              <ul className="mt-3 space-y-1 text-sm text-gray-600 text-left pl-4">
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
            </div>

            {/* Right Price Box */}
            <div 
              className="rounded-xl p-6 text-center"
              style={{ backgroundColor: '#F3F5FF' }}
            >
              <div 
                className="font-bold"
                style={{ 
                  color: '#C8102E', 
                  fontSize: '48px',
                  fontFamily: 'Helvetica Neue, Arial, sans-serif'
                }}
              >
                £10.99
              </div>
              <p className="text-gray-700 mt-2 font-medium">Multi-Country Package</p>
              <ul className="mt-3 space-y-1 text-sm text-gray-600 text-left pl-4">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  UK + any other country
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  Multiple document types
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  Priority processing
                </li>
              </ul>
            </div>
          </div>

          {/* Document Type Icons */}
          <div className="py-4">
            <p 
              className="text-center mb-4 font-medium"
              style={{ color: '#003087', fontSize: '16px' }}
            >
              Accepted Document Types
            </p>
            <div className="grid grid-cols-6 gap-4">
              {documentTypes.map((doc, idx) => (
                <div key={idx} className="text-center">
                  <div 
                    className="w-16 h-16 mx-auto rounded-xl flex items-center justify-center text-3xl"
                    style={{ backgroundColor: '#F3F5FF' }}
                  >
                    {doc.icon}
                  </div>
                  <p className="mt-2 text-xs text-gray-700 font-medium">{doc.name}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Trust Badges */}
          <div className="py-4 border-t border-gray-200">
            <div className="flex items-center justify-center gap-6">
              {/* HMPO Badge */}
              <div className="text-center px-4 py-2 rounded-lg border border-gray-200">
                <div className="font-bold text-sm" style={{ color: '#003087' }}>HMPO</div>
                <div className="text-xs text-gray-500">Compliant</div>
              </div>
              {/* DVLA Badge */}
              <div className="text-center px-4 py-2 rounded-lg border border-gray-200">
                <div className="font-bold text-sm" style={{ color: '#003087' }}>DVLA</div>
                <div className="text-xs text-gray-500">Approved</div>
              </div>
              {/* GOV.UK Badge */}
              <div className="text-center px-4 py-2 rounded-lg border border-gray-200">
                <div className="font-bold text-sm" style={{ color: '#003087' }}>GOV.UK</div>
                <div className="text-xs text-gray-500">Standards</div>
              </div>
              {/* 98% Approved */}
              <div className="text-center px-4 py-2 rounded-lg border border-gray-200">
                <div className="font-bold text-sm text-green-600">98%</div>
                <div className="text-xs text-gray-500">Approved</div>
              </div>
              {/* GDPR */}
              <div className="text-center px-4 py-2 rounded-lg border border-gray-200">
                <div className="font-bold text-sm" style={{ color: '#003087' }}>GDPR</div>
                <div className="text-xs text-gray-500">Compliant</div>
              </div>
            </div>
          </div>

          {/* Contact & QR Section */}
          <div className="flex items-end justify-between pt-4 border-t border-gray-200">
            <div className="space-y-2">
              <p 
                style={{ 
                  color: '#003087', 
                  fontSize: '16px',
                  fontFamily: 'Helvetica Neue, Arial, sans-serif'
                }}
              >
                📧 wallington.cameras@yahoo.com
              </p>
              <p 
                style={{ 
                  color: '#003087', 
                  fontSize: '16px',
                  fontFamily: 'Helvetica Neue, Arial, sans-serif'
                }}
              >
                🌐 www.photocode.online
              </p>
            </div>
            
            {/* QR Code Placeholder */}
            <div className="text-center">
              <div 
                className="w-24 h-24 rounded-lg flex items-center justify-center border-2"
                style={{ borderColor: '#003087' }}
              >
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://photocode.online`}
                  alt="QR Code"
                  className="w-20 h-20"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Scan to visit</p>
            </div>
          </div>
        </div>

        {/* Government Blue Footer Bar */}
        <div 
          className="mt-auto py-3 text-center"
          style={{ backgroundColor: '#003087' }}
        >
          <p className="text-white text-sm font-medium">
            UK Government Compliant Digital Photo Service
          </p>
        </div>
      </div>

      {/* Print Button - Hidden when printing */}
      <div className="text-center mt-6 print:hidden">
        <button
          onClick={() => window.print()}
          className="px-8 py-3 rounded-lg text-white font-medium text-lg shadow-lg hover:shadow-xl transition-all"
          style={{ backgroundColor: '#003087' }}
        >
          🖨️ Print Flyer
        </button>
        <p className="text-gray-500 text-sm mt-2">
          Optimized for A4 paper (210mm × 297mm)
        </p>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
    </div>
  );
}