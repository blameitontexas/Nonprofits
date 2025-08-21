import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import axios from 'axios';
import {
  Heart,
  Activity,
  Moon,
  TrendingUp,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  Plus,
  Smartphone
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HealthDashboard = ({ userId, className = "" }) => {
  const [healthData, setHealthData] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showSyncForm, setShowSyncForm] = useState(false);
  const [newDataForm, setNewDataForm] = useState({
    data_source: 'manual',
    data_type: 'heart_rate',
    value: '',
    notes: ''
  });

  useEffect(() => {
    if (userId) {
      fetchHealthData();
    }
  }, [userId]);

  const fetchHealthData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/health/${userId}?limit=50`);
      const data = response.data.health_data || [];
      setHealthData(data);
      
      // Calculate basic stats
      const heartRateData = data.filter(d => d.data_type === 'heart_rate');
      const sleepData = data.filter(d => d.data_type === 'sleep');
      const activityData = data.filter(d => d.data_type === 'activity');
      
      setStats({
        total_records: data.length,
        latest_heart_rate: heartRateData.length > 0 ? heartRateData[0].value.bpm : null,
        latest_sleep: sleepData.length > 0 ? sleepData[0].value.hours : null,
        latest_activity: activityData.length > 0 ? activityData[0].value.steps : null,
        last_sync: data.length > 0 ? data[0].timestamp : null
      });
    } catch (error) {
      console.error('Failed to fetch health data:', error);
    } finally {
      setLoading(false);
    }
  };

  const syncHealthData = async (e) => {
    e.preventDefault();
    try {
      let value = {};
      
      // Parse value based on data type
      switch (newDataForm.data_type) {
        case 'heart_rate':
          value = { bpm: parseInt(newDataForm.value), timestamp: new Date().toISOString() };
          break;
        case 'blood_pressure':
          const [systolic, diastolic] = newDataForm.value.split('/');
          value = { systolic: parseInt(systolic), diastolic: parseInt(diastolic), timestamp: new Date().toISOString() };
          break;
        case 'sleep':
          value = { hours: parseFloat(newDataForm.value), quality: 'good', timestamp: new Date().toISOString() };
          break;
        case 'activity':
          value = { steps: parseInt(newDataForm.value), timestamp: new Date().toISOString() };
          break;
        case 'mood':
          value = { scale: parseInt(newDataForm.value), notes: newDataForm.notes, timestamp: new Date().toISOString() };
          break;
        default:
          value = { value: newDataForm.value, notes: newDataForm.notes, timestamp: new Date().toISOString() };
      }

      await axios.post(`${API}/health/sync`, {
        user_id: userId,
        data_source: newDataForm.data_source,
        data_type: newDataForm.data_type,
        value: value,
        metadata: { notes: newDataForm.notes }
      });

      // Reset form and refresh data
      setNewDataForm({
        data_source: 'manual',
        data_type: 'heart_rate',
        value: '',
        notes: ''
      });
      setShowSyncForm(false);
      fetchHealthData();
    } catch (error) {
      console.error('Failed to sync health data:', error);
      alert('Failed to sync health data. Please try again.');
    }
  };

  const getDataTypeIcon = (dataType) => {
    switch (dataType) {
      case 'heart_rate':
      case 'blood_pressure':
        return <Heart className="h-5 w-5" />;
      case 'activity':
        return <Activity className="h-5 w-5" />;
      case 'sleep':
        return <Moon className="h-5 w-5" />;
      case 'mood':
        return <TrendingUp className="h-5 w-5" />;
      default:
        return <CheckCircle className="h-5 w-5" />;
    }
  };

  const formatHealthValue = (dataType, value) => {
    switch (dataType) {
      case 'heart_rate':
        return `${value.bpm} BPM`;
      case 'blood_pressure':
        return `${value.systolic}/${value.diastolic} mmHg`;
      case 'sleep':
        return `${value.hours} hours`;
      case 'activity':
        return `${value.steps?.toLocaleString()} steps`;
      case 'mood':
        return `${value.scale}/10`;
      default:
        return JSON.stringify(value);
    }
  };

  if (loading) {
    return (
      <div className={`health-dashboard ${className}`}>
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`health-dashboard ${className}`}>
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white p-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Heart className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-xl">Health Dashboard</h3>
                <p className="text-pink-100">Track your health metrics and progress</p>
              </div>
            </div>
            <button
              onClick={() => setShowSyncForm(!showSyncForm)}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="h-5 w-5 inline mr-2" />
              Add Data
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="p-6 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="stats-card"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Heart Rate</p>
                  <p className="text-2xl font-bold text-red-600">
                    {stats.latest_heart_rate ? `${stats.latest_heart_rate} BPM` : 'No data'}
                  </p>
                </div>
                <Heart className="h-8 w-8 text-red-400" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="stats-card"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Sleep</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {stats.latest_sleep ? `${stats.latest_sleep}h` : 'No data'}
                  </p>
                </div>
                <Moon className="h-8 w-8 text-blue-400" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="stats-card"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Activity</p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.latest_activity ? `${stats.latest_activity?.toLocaleString()}` : 'No data'}
                  </p>
                </div>
                <Activity className="h-8 w-8 text-green-400" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="stats-card"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Last Sync</p>
                  <p className="text-sm font-medium text-gray-800">
                    {stats.last_sync ? format(new Date(stats.last_sync), 'MMM dd, HH:mm') : 'Never'}
                  </p>
                </div>
                <Smartphone className="h-8 w-8 text-gray-400" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Add Data Form */}
        {showSyncForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-6 bg-blue-50 border-t border-blue-100"
          >
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Add Health Data</h4>
            <form onSubmit={syncHealthData} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Data Type</label>
                <select
                  value={newDataForm.data_type}
                  onChange={(e) => setNewDataForm({...newDataForm, data_type: e.target.value})}
                  className="modern-input"
                >
                  <option value="heart_rate">Heart Rate (BPM)</option>
                  <option value="blood_pressure">Blood Pressure (Systolic/Diastolic)</option>
                  <option value="sleep">Sleep (Hours)</option>
                  <option value="activity">Activity (Steps)</option>
                  <option value="mood">Mood (1-10 Scale)</option>
                  <option value="weight">Weight</option>
                  <option value="symptoms">Symptoms</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Value</label>
                <input
                  type="text"
                  value={newDataForm.value}
                  onChange={(e) => setNewDataForm({...newDataForm, value: e.target.value})}
                  placeholder="Enter value (e.g., 72 for heart rate, 120/80 for BP)"
                  className="modern-input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Source</label>
                <select
                  value={newDataForm.data_source}
                  onChange={(e) => setNewDataForm({...newDataForm, data_source: e.target.value})}
                  className="modern-input"
                >
                  <option value="manual">Manual Entry</option>
                  <option value="apple_health">Apple Health</option>
                  <option value="fitbit">Fitbit</option>
                  <option value="medical_device">Medical Device</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                <input
                  type="text"
                  value={newDataForm.notes}
                  onChange={(e) => setNewDataForm({...newDataForm, notes: e.target.value})}
                  placeholder="Additional notes"
                  className="modern-input"
                />
              </div>

              <div className="md:col-span-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowSyncForm(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  Add Health Data
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Recent Health Data */}
        <div className="p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Health Data</h4>
          {healthData.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500">No health data available</p>
              <p className="text-sm text-gray-400">Start by adding your first health metric</p>
            </div>
          ) : (
            <div className="space-y-3">
              {healthData.slice(0, 10).map((data, index) => (
                <motion.div
                  key={data.id || index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      {getDataTypeIcon(data.data_type)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 capitalize">
                        {data.data_type.replace('_', ' ')}
                      </p>
                      <p className="text-sm text-gray-600">
                        {formatHealthValue(data.data_type, data.value)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {format(new Date(data.timestamp), 'MMM dd, HH:mm')}
                    </p>
                    <p className="text-xs text-gray-400 capitalize">
                      {data.data_source.replace('_', ' ')}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HealthDashboard;