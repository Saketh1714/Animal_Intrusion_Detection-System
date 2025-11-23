import { Header } from './Header';
import { Activity, Shield, Zap, TrendingUp } from 'lucide-react';

export function Home({ user, onLogout }) {
  const features = [
    {
      icon: Activity,
      title: 'Real-Time Monitoring',
      description: 'Monitor vibration and ultrasonic sensors in real-time to detect animal intrusions.',
      color: 'bg-blue-100 text-blue-600',
    },
    {
      icon: Shield,
      title: 'Smart Protection',
      description: 'Automatic actuator control based on configurable threshold values.',
      color: 'bg-green-100 text-green-600',
    },
    {
      icon: Zap,
      title: 'Instant Response',
      description: 'Grove speaker and laser actuators respond immediately to threats.',
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      icon: TrendingUp,
      title: 'Data Analytics',
      description: 'View sensor data in list or chart format and export for analysis.',
      color: 'bg-purple-100 text-purple-600',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} onLogout={onLogout} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl p-8 md:p-12 mb-12 text-white">
          <div className="flex items-start gap-6">
            {user.photoUrl ? (
              <img
                src={user.photoUrl}
                alt={user.name}
                className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center text-green-600 text-3xl shadow-lg">
                {user.name?.charAt(0).toUpperCase() || 'A'}
              </div>
            )}
            
            <div className="flex-1">
              <h1 className="text-white mb-2">
                Welcome back, {user.name || 'Admin'}!
              </h1>
              <p className="text-green-50 text-lg">
                Your animal intrusion detection system is active and monitoring.
              </p>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-12">
          <h2 className="text-gray-900 mb-6">System Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <h2 className="text-gray-900 mb-6">System Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border-l-4 border-green-500 pl-4">
              <p className="text-sm text-gray-600 mb-1">System Status</p>
              <p className="text-2xl text-gray-900">Active</p>
            </div>
            <div className="border-l-4 border-blue-500 pl-4">
              <p className="text-sm text-gray-600 mb-1">Sensors Online</p>
              <p className="text-2xl text-gray-900">2 / 2</p>
            </div>
            <div className="border-l-4 border-purple-500 pl-4">
              <p className="text-sm text-gray-600 mb-1">Actuators Ready</p>
              <p className="text-2xl text-gray-900">2 / 2</p>
            </div>
          </div>
        </div>

        {/* Getting Started */}
        <div className="mt-12 bg-blue-50 border border-blue-100 rounded-xl p-8">
          <h3 className="text-gray-900 mb-4">Getting Started</h3>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm">1</span>
              <span>Visit the <strong>Sensors</strong> page to view real-time sensor data and configure thresholds.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm">2</span>
              <span>Control actuators manually or let the system respond automatically based on thresholds.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm">3</span>
              <span>Check the <strong>Dashboard</strong> to view historical data in list or chart format.</span>
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
