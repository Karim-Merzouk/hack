import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { MOCK_DELIVERIES, MOCK_PARTNERS } from './constants';
import { DeliveryTask, AppView, DeliveryStatus, Partner } from './types';
import { 
  Package, MapPin, Phone, Navigation, CheckCircle, 
  XCircle, Store, ChevronRight, ArrowLeft, Search, Truck, Map
} from './components/IconComponents';
import { ValidationModal } from './components/ValidationModal';

export default function App() {
  const [tasks, setTasks] = useState<DeliveryTask[]>(MOCK_DELIVERIES);
  const [currentView, setCurrentView] = useState<AppView>('DASHBOARD');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  
  // Stats
  const completedCount = tasks.filter(t => t.status === DeliveryStatus.DELIVERED || t.status === DeliveryStatus.TRANSFERRED_PARTNER).length;
  const progress = (completedCount / tasks.length) * 100;

  // Active task derived state
  const activeTask = tasks.find(t => t.id === activeTaskId);

  // Handlers
  const startDelivery = (id: string) => {
    setActiveTaskId(id);
    setCurrentView('DELIVERY_DETAILS');
  };

  const handleDeliverySuccess = () => {
    if (!activeTaskId) return;
    updateTaskStatus(activeTaskId, DeliveryStatus.DELIVERED);
    goBackToDashboard();
  };

  const handleDeliveryAbsent = () => {
    // Auto-select closest partner
    const closestPartner = MOCK_PARTNERS[0]; // In real app, calculate based on location
    setSelectedPartner(closestPartner);
    setCurrentView('VALIDATION');
  };

  const handlePartnerSelect = (partner: Partner) => {
    setSelectedPartner(partner);
    setCurrentView('VALIDATION');
  };

  const handlePartnerValidationSuccess = () => {
    if (!activeTaskId) return;
    updateTaskStatus(activeTaskId, DeliveryStatus.TRANSFERRED_PARTNER);
    setSelectedPartner(null);
    goBackToDashboard();
  };

  const handlePartnerDropOffComplete = (taskId: string) => {
    updateTaskStatus(taskId, DeliveryStatus.DELIVERED);
    setCurrentView('DASHBOARD');
  };

  const updateTaskStatus = (id: string, status: DeliveryStatus) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const goBackToDashboard = () => {
    setActiveTaskId(null);
    setCurrentView('DASHBOARD');
  };

  // --- Views ---

  const renderRouteMap = () => {
    const pendingTasks = tasks.filter(t => t.status === DeliveryStatus.PENDING);
    const transferredTasks = tasks.filter(t => t.status === DeliveryStatus.TRANSFERRED_PARTNER);
    
    // Get next delivery (first pending task based on time) OR first transferred delivery
    const nextDelivery = pendingTasks.length > 0 ? pendingTasks[0] : null;
    const nextTransferredDelivery = transferredTasks.length > 0 ? transferredTasks[0] : null;
    
    // Show partner if there's a transferred delivery, otherwise show regular delivery
    const showPartner = nextTransferredDelivery !== null;
    const closestPartner = showPartner ? MOCK_PARTNERS[0] : null;
    
    // Function to convert lat/lng to screen position
    // Algiers bounds approximately: lat 36.7-36.8, lng 3.0-3.15
    const convertGeoToPosition = (lat: number, lng: number) => {
      const mapBounds = {
        minLat: 36.69,
        maxLat: 36.81,
        minLng: 2.95,
        maxLng: 3.20
      };
      
      const x = ((lng - mapBounds.minLng) / (mapBounds.maxLng - mapBounds.minLng)) * 100;
      const y = ((mapBounds.maxLat - lat) / (mapBounds.maxLat - mapBounds.minLat)) * 100;
      
      return { x: Math.max(10, Math.min(90, x)), y: Math.max(15, Math.min(85, y)) };
    };
    
    // Starting position (Yalidine depot - example location in central Algiers)
    const startPosition = convertGeoToPosition(36.7538, 3.0588);
    
    return (
      <div className="flex flex-col h-[calc(100vh-64px)] pb-16">
        {/* Map View with Route */}
        <div className="relative flex-1 bg-gray-200 w-full overflow-hidden">
          {/* Map Background */}
          <iframe
            className="absolute inset-0 w-full h-full pointer-events-auto"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d103126.83610452417!2d2.869674744531251!3d36.813768499999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x128fb2698a51e237%3A0x4c11e3915b2ad8d!2sAlgiers%2C%20Algeria!5e0!3m2!1sen!2sus!4v1732780000000!5m2!1sen!2sus"
            style={{ border: 0, filter: 'grayscale(0.2) brightness(0.95)', transform: 'translateY(-25%)' }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
          
          {/* Route Path - SVG Overlay */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 10 }}>
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                <polygon points="0 0, 10 3, 0 6" fill="#b91c1c" />
              </marker>
            </defs>
            {/* Draw path from start to next delivery or to partner if transferred */}
            {nextDelivery && !closestPartner && (
              <line
                x1={`${startPosition.x}%`}
                y1={`${startPosition.y}%`}
                x2={`${convertGeoToPosition(nextDelivery.client.geo.lat, nextDelivery.client.geo.lng).x}%`}
                y2={`${convertGeoToPosition(nextDelivery.client.geo.lat, nextDelivery.client.geo.lng).y}%`}
                stroke="#b91c1c"
                strokeWidth="4"
                strokeDasharray="8,8"
                markerEnd="url(#arrowhead)"
                opacity="0.9"
              />
            )}
            {closestPartner && (
              <line
                x1={`${startPosition.x}%`}
                y1={`${startPosition.y}%`}
                x2={`${convertGeoToPosition(closestPartner.geo.lat, closestPartner.geo.lng).x}%`}
                y2={`${convertGeoToPosition(closestPartner.geo.lat, closestPartner.geo.lng).y}%`}
                stroke="#f59e0b"
                strokeWidth="4"
                strokeDasharray="8,8"
                markerEnd="url(#arrowhead)"
                opacity="0.9"
              />
            )}
          </svg>

          {/* Next Delivery Marker or Partner Marker */}
          <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 20 }}>
            {nextDelivery && !closestPartner && (
              <div
                className="absolute pointer-events-auto"
                style={{ 
                  left: `${convertGeoToPosition(nextDelivery.client.geo.lat, nextDelivery.client.geo.lng).x}%`, 
                  top: `${convertGeoToPosition(nextDelivery.client.geo.lat, nextDelivery.client.geo.lng).y}%`, 
                  transform: 'translate(-50%, -50%)' 
                }}
              >
                <div className="relative group">
                  {/* Pulsing Marker Pin */}
                  <div className="relative">
                    <div className="absolute inset-0 bg-red-700 rounded-full animate-ping opacity-75"></div>
                    <div className="relative bg-red-700 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-2xl border-4 border-white">
                      <MapPin className="w-6 h-6" />
                    </div>
                  </div>
                  {/* Info Popup on Hover */}
                  <div className="absolute left-14 top-0 bg-white p-4 rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none w-56 z-10 border-2 border-red-100">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-red-700 text-white text-xs font-bold px-2 py-1 rounded">NEXT</span>
                      <span className="text-xs font-semibold text-red-700">{nextDelivery.estimatedTime}</span>
                    </div>
                    <h4 className="font-bold text-sm text-gray-900">{nextDelivery.client.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">{nextDelivery.client.address}</p>
                    <p className="text-xs font-semibold text-gray-700 mt-2">{nextDelivery.parcel.price} DZD</p>
                  </div>
                </div>
              </div>
            )}
            
            {closestPartner && (
              <div
                className="absolute pointer-events-auto"
                style={{ 
                  left: `${convertGeoToPosition(closestPartner.geo.lat, closestPartner.geo.lng).x}%`, 
                  top: `${convertGeoToPosition(closestPartner.geo.lat, closestPartner.geo.lng).y}%`, 
                  transform: 'translate(-50%, -50%)' 
                }}
              >
                <div className="relative group">
                  {/* Pulsing Partner Marker */}
                  <div className="relative">
                    <div className="absolute inset-0 bg-amber-500 rounded-full animate-ping opacity-75"></div>
                    <div className="relative bg-amber-500 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-2xl border-4 border-white">
                      <Store className="w-6 h-6" />
                    </div>
                  </div>
                  {/* Info Popup on Hover */}
                  <div className="absolute left-14 top-0 bg-white p-4 rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none w-56 z-10 border-2 border-amber-100">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded">PICKUP POINT</span>
                    </div>
                    <h4 className="font-bold text-sm text-gray-900">{closestPartner.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">{closestPartner.address}</p>
                    <p className="text-xs font-semibold text-amber-600 mt-2">{closestPartner.distance} away</p>
                  </div>
                </div>
              </div>
            )}

            {/* Current Location - Starting Point */}
            <div className="absolute pointer-events-auto" style={{ left: `${startPosition.x}%`, top: `${startPosition.y}%`, transform: 'translate(-50%, -50%)' }}>
              <div className="bg-blue-600 p-3 rounded-full shadow-xl ring-4 ring-white animate-pulse">
                <Truck className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          {/* Back Button */}
          <button 
            onClick={() => setCurrentView('DASHBOARD')}
            className="absolute top-4 left-4 bg-white p-2 rounded-full shadow-md z-30 pointer-events-auto"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>

          {/* Route Info Card */}
          <div className="absolute bottom-4 left-4 right-4 bg-white rounded-2xl shadow-2xl p-4 z-30 pointer-events-auto">
            {closestPartner ? (
              <>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-lg text-gray-900">Drop at Pickup Point</h3>
                  <span className="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full">
                    {closestPartner.distance}
                  </span>
                </div>
                <div className="mb-3">
                  <p className="font-bold text-gray-900">{closestPartner.name}</p>
                  <p className="text-sm text-gray-500">{closestPartner.address}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-amber-50 p-2 rounded-lg text-center">
                    <p className="text-xs text-gray-500">Type</p>
                    <p className="text-sm font-bold text-gray-900">{closestPartner.type}</p>
                  </div>
                  <div className="bg-amber-50 p-2 rounded-lg text-center">
                    <p className="text-xs text-gray-500">Rating</p>
                    <p className="text-sm font-bold text-amber-600">★ {closestPartner.rating}</p>
                  </div>
                </div>
                <button
                  onClick={() => nextTransferredDelivery && handlePartnerDropOffComplete(nextTransferredDelivery.id)}
                  className="w-full bg-amber-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-amber-500/30 active:scale-95 transition-transform"
                >
                  <CheckCircle className="w-5 h-5" />
                  Drop-off Complete
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-lg text-gray-900">Next Delivery</h3>
                  <span className="bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full">
                    {nextDelivery?.estimatedTime || 'N/A'}
                  </span>
                </div>
                {nextDelivery ? (
                  <>
                    <div className="mb-3">
                      <p className="font-bold text-gray-900">{nextDelivery.client.name}</p>
                      <p className="text-sm text-gray-500">{nextDelivery.client.address}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-gray-50 p-2 rounded-lg text-center">
                        <p className="text-xs text-gray-500">To Collect</p>
                        <p className="text-sm font-bold text-gray-900">{nextDelivery.parcel.price} DZD</p>
                      </div>
                      <div className="bg-gray-50 p-2 rounded-lg text-center">
                        <p className="text-xs text-gray-500">Remaining</p>
                        <p className="text-sm font-bold text-green-600">{pendingTasks.length} stops</p>
                      </div>
                    </div>
                    <button
                      onClick={() => startDelivery(nextDelivery.id)}
                      className="w-full bg-red-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-red-700/30 active:scale-95 transition-transform"
                    >
                      <Navigation className="w-5 h-5" />
                      Start Delivery
                    </button>
                  </>
                ) : (
                  <p className="text-center text-gray-500 py-4">No pending deliveries</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderDashboard = () => (
    <div className="p-4 space-y-6 pb-24">
      {/* Optimization Banner */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white p-5 rounded-2xl shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-1">Route Optimized</h2>
          <p className="text-gray-300 text-sm">Traffic conditions updated 2m ago</p>
          <div className="mt-4 flex items-center gap-2">
            <div className="h-2 flex-1 bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-red-700 transition-all duration-1000" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="text-xs font-bold text-red-700">{completedCount}/{tasks.length}</span>
          </div>
        </div>
        <div className="absolute right-[-20px] top-[-20px] opacity-10">
          <Navigation className="w-32 h-32" />
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-800 px-1">Today's Deliveries</h3>
        {tasks.map((task, index) => {
          const isPending = task.status === DeliveryStatus.PENDING;
          const isDone = task.status !== DeliveryStatus.PENDING;
          
          return (
            <div 
              key={task.id} 
              className={`bg-white p-4 rounded-xl border transition-all ${
                isPending ? 'border-l-4 border-l-red-700 shadow-sm hover:shadow-md' : 'border-gray-100 opacity-60'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-bold text-gray-900">{task.client.name}</h4>
                  <p className="text-sm text-gray-500">{task.client.wilaya}</p>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-xs font-semibold bg-gray-100 px-2 py-1 rounded text-gray-600 mb-1">
                    {task.estimatedTime}
                  </span>
                  {isDone && (
                    <span className={`text-xs font-bold px-2 py-1 rounded ${
                      task.status === DeliveryStatus.FAILED ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                    }`}>
                      {task.status === DeliveryStatus.TRANSFERRED_PARTNER ? 'PARTNER' : 'DELIVERED'}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                <MapPin className="w-4 h-4 text-red-700" />
                <span className="truncate">{task.client.address}</span>
              </div>

              {isPending && (
                <button 
                  onClick={() => startDelivery(task.id)}
                  className="w-full bg-black text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                  <Navigation className="w-4 h-4" />
                  Start Delivery
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderDeliveryDetails = () => {
    if (!activeTask) return null;
    
    return (
      <div className="flex flex-col h-[calc(100vh-64px)]">
        {/* Map Placeholder */}
        <div className="relative h-1/3 bg-gray-200 w-full overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/Algiers_map.png')] bg-cover bg-center opacity-50 grayscale"></div>
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="bg-red-700 p-3 rounded-full shadow-xl ring-4 ring-white animate-bounce">
                <Truck className="w-6 h-6 text-white" />
             </div>
          </div>
          {/* Back Button */}
          <button 
            onClick={goBackToDashboard}
            className="absolute top-4 left-4 bg-white p-2 rounded-full shadow-md z-10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        </div>

        {/* Action Card */}
        <div className="flex-1 bg-white -mt-6 rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.1)] p-6 flex flex-col relative z-10">
          <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-6"></div>
          
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{activeTask.client.name}</h1>
              <p className="text-gray-500 mt-1">{activeTask.client.address}</p>
            </div>
            <div className="bg-red-100 p-2 rounded-lg">
               <Package className="w-6 h-6 text-red-800" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gray-50 p-3 rounded-xl">
              <p className="text-xs text-gray-500 uppercase font-semibold">Amount to Collect</p>
              <p className="text-lg font-bold text-gray-900">{activeTask.parcel.price} DZD</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl">
              <p className="text-xs text-gray-500 uppercase font-semibold">Tracking ID</p>
              <p className="text-lg font-bold text-gray-900">{activeTask.parcel.trackingId}</p>
            </div>
          </div>

          <div className="space-y-4 mb-auto">
            <a href={`tel:${activeTask.client.phone}`} className="flex items-center gap-4 p-4 border rounded-xl hover:bg-gray-50 transition-colors">
              <div className="bg-green-100 p-2 rounded-full">
                <Phone className="w-5 h-5 text-green-600" />
              </div>
              <span className="font-semibold text-gray-700">Call Client</span>
            </a>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
             <button 
                onClick={handleDeliveryAbsent}
                className="bg-red-50 text-red-600 border border-red-100 py-4 rounded-xl font-bold flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform"
             >
                <XCircle className="w-6 h-6 mb-1" />
                Client Absent
             </button>
             <button 
                onClick={handleDeliverySuccess}
                className="bg-red-700 text-white py-4 rounded-xl font-bold flex flex-col items-center justify-center gap-1 shadow-lg shadow-red-700/30 active:scale-95 transition-transform"
             >
                <CheckCircle className="w-6 h-6 mb-1" />
                Delivered
             </button>
          </div>
        </div>
      </div>
    );
  };

  const renderPartnerSelection = () => (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-50">
      <div className="bg-white p-4 shadow-sm z-10 sticky top-0">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => setCurrentView('DELIVERY_DETAILS')} className="p-1">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-bold">Select Partner</h2>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search nearby partners..." 
            className="w-full bg-gray-100 p-3 pl-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-700"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <p className="text-sm text-gray-500 font-medium">RECOMMENDED PARTNERS</p>
        
        {MOCK_PARTNERS.map(partner => (
          <button 
            key={partner.id}
            onClick={() => handlePartnerSelect(partner)}
            className="w-full bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4 hover:border-red-700 transition-colors text-left group"
          >
            <div className="bg-red-200 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-red-700 transition-colors">
              <Store className="w-6 h-6 text-red-800 group-hover:text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">{partner.name}</h3>
              <p className="text-sm text-gray-500">{partner.type} • {partner.distance}</p>
              <div className="flex items-center gap-1 mt-1">
                 <div className="text-red-700 text-xs">★★★★☆</div>
                 <span className="text-xs text-gray-400">({partner.rating})</span>
              </div>
            </div>
            <ChevronRight className="text-gray-300" />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <Header />
      
      <main className="max-w-md mx-auto bg-white min-h-[calc(100vh-64px)] shadow-2xl overflow-hidden relative">
        {currentView === 'DASHBOARD' && renderDashboard()}
        {currentView === 'ROUTE_MAP' && renderRouteMap()}
        {currentView === 'DELIVERY_DETAILS' && renderDeliveryDetails()}
      </main>

      {/* Bottom Navigation */}
      {(currentView === 'DASHBOARD' || currentView === 'ROUTE_MAP') && (
        <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 max-w-md w-full bg-white border-t border-gray-200 shadow-2xl z-50">
          <div className="flex justify-around items-center py-3 px-4">
            <button
              onClick={() => setCurrentView('DASHBOARD')}
              className={`flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors ${
                currentView === 'DASHBOARD' ? 'text-red-700 bg-red-50' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Package className="w-6 h-6" />
              <span className="text-xs font-medium">Deliveries</span>
            </button>
            <button
              onClick={() => setCurrentView('ROUTE_MAP')}
              className={`flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors ${
                currentView === 'ROUTE_MAP' ? 'text-red-700 bg-red-50' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Map className="w-6 h-6" />
              <span className="text-xs font-medium">Route</span>
            </button>
          </div>
        </nav>
      )}

      {/* Modals */}
      {currentView === 'VALIDATION' && selectedPartner && (
        <ValidationModal 
          partner={selectedPartner}
          onCancel={() => setCurrentView('DELIVERY_DETAILS')}
          onConfirm={handlePartnerValidationSuccess}
        />
      )}
    </div>
  );
}