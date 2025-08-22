import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Brain, Users, Edit, Trash2, Share, Lock, 
  Calendar, Camera, FileText, Image, Video, Music,
  Search, Filter, MoreVertical, Eye, Heart
} from 'lucide-react';

const MemorySpacesManager = ({ userId }) => {
  const [memorySpaces, setMemorySpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [newSpace, setNewSpace] = useState({
    title: '',
    description: '',
    privacy: 'private',
    collaborators: []
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMemorySpaces();
  }, [userId]);

  const fetchMemorySpaces = async () => {
    try {
      // Mock data since we don't have the backend endpoint yet
      const mockSpaces = [
        {
          id: '1',
          title: 'Family Vacation 2023',
          description: 'Summer vacation memories with family at the beach',
          privacy: 'shared',
          collaborators: ['Sarah', 'Mom', 'Dad'],
          created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
          updated_at: new Date(Date.now() - 86400000 * 5).toISOString(),
          memory_count: 24,
          media_count: 18,
          type: 'collaborative',
          tags: ['family', 'vacation', 'beach', 'summer']
        },
        {
          id: '2',
          title: 'Childhood Home',
          description: 'Memories from my childhood home and neighborhood',
          privacy: 'private',
          collaborators: [],
          created_at: new Date(Date.now() - 86400000 * 60).toISOString(),
          updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
          memory_count: 15,
          media_count: 8,
          type: 'personal',
          tags: ['childhood', 'home', 'nostalgia']
        },
        {
          id: '3',
          title: 'Wedding Day',
          description: 'Our special day and all the wonderful moments',
          privacy: 'shared',
          collaborators: ['Alex', 'Best Man', 'Maid of Honor'],
          created_at: new Date(Date.now() - 86400000 * 90).toISOString(),
          updated_at: new Date(Date.now() - 86400000 * 1).toISOString(),
          memory_count: 42,
          media_count: 156,
          type: 'milestone',
          tags: ['wedding', 'love', 'celebration', 'milestone']
        }
      ];
      setMemorySpaces(mockSpaces);
    } catch (error) {
      console.error('Failed to fetch memory spaces:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSpace = async () => {
    try {
      const space = {
        ...newSpace,
        id: Date.now().toString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        memory_count: 0,
        media_count: 0,
        type: 'personal'
      };
      
      setMemorySpaces(prev => [space, ...prev]);
      setShowCreateModal(false);
      setNewSpace({ title: '', description: '', privacy: 'private', collaborators: [] });
    } catch (error) {
      console.error('Failed to create memory space:', error);
      alert('Failed to create memory space. Please try again.');
    }
  };

  const handleDeleteSpace = async (spaceId) => {
    if (window.confirm('Are you sure you want to delete this memory space? This action cannot be undone.')) {
      try {
        setMemorySpaces(prev => prev.filter(space => space.id !== spaceId));
        alert('Memory space deleted successfully');
      } catch (error) {
        console.error('Failed to delete memory space:', error);
        alert('Failed to delete memory space. Please try again.');
      }
    }
  };

  const getPrivacyIcon = (privacy) => {
    return privacy === 'private' ? <Lock className="h-4 w-4" /> : <Users className="h-4 w-4" />;
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'collaborative':
        return 'bg-blue-100 text-blue-800';
      case 'milestone':
        return 'bg-purple-100 text-purple-800';
      case 'personal':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredSpaces = memorySpaces.filter(space =>
    space.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    space.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    space.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Memory Spaces</h3>
          <p className="text-gray-600">Create and manage your memory reconstruction spaces</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Space
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search memory spaces..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
        />
      </div>

      {/* Memory Spaces Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredSpaces.map((space) => (
            <motion.div
              key={space.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow"
            >
              {/* Card Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-2">
                    {getPrivacyIcon(space.privacy)}
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(space.type)}`}>
                      {space.type}
                    </span>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
                
                <h4 className="text-lg font-bold text-gray-900 mb-2">{space.title}</h4>
                <p className="text-gray-600 text-sm mb-3">{space.description}</p>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {space.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      #{tag}
                    </span>
                  ))}
                  {space.tags.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      +{space.tags.length - 3}
                    </span>
                  )}
                </div>
              </div>

              {/* Card Content */}
              <div className="p-6">
                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">{space.memory_count}</p>
                    <p className="text-xs text-gray-600">Memories</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{space.media_count}</p>
                    <p className="text-xs text-gray-600">Media Files</p>
                  </div>
                </div>

                {/* Collaborators */}
                {space.collaborators.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Collaborators:</p>
                    <div className="flex flex-wrap gap-1">
                      {space.collaborators.slice(0, 3).map((collaborator) => (
                        <span key={collaborator} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                          {collaborator}
                        </span>
                      ))}
                      {space.collaborators.length > 3 && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                          +{space.collaborators.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => setSelectedSpace(space)}
                    className="flex-1 bg-purple-600 text-white py-2 px-3 rounded-lg hover:bg-purple-700 transition-colors text-sm flex items-center justify-center"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </button>
                  <button
                    onClick={() => handleDeleteSpace(space.id)}
                    className="bg-red-100 text-red-600 py-2 px-3 rounded-lg hover:bg-red-200 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Last Updated */}
                <p className="text-xs text-gray-500 mt-3 text-center">
                  Updated {new Date(space.updated_at).toLocaleDateString()}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredSpaces.length === 0 && !loading && (
        <div className="text-center py-12">
          <Brain className="h-16 w-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Memory Spaces Found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm ? 'No spaces match your search.' : 'Create your first memory space to get started.'}
          </p>
          {!searchTerm && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Create Your First Memory Space
            </button>
          )}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4">Create Memory Space</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  value={newSpace.title}
                  onChange={(e) => setNewSpace({...newSpace, title: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., Family Vacation 2024"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newSpace.description}
                  onChange={(e) => setNewSpace({...newSpace, description: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  rows="3"
                  placeholder="Describe what this memory space will contain..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Privacy Setting</label>
                <select
                  value={newSpace.privacy}
                  onChange={(e) => setNewSpace({...newSpace, privacy: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="private">Private (only you)</option>
                  <option value="shared">Shared (invite collaborators)</option>
                </select>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateSpace}
                disabled={!newSpace.title.trim()}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Create Space
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* View Modal */}
      {selectedSpace && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{selectedSpace.title}</h3>
                <p className="text-gray-600 mt-1">{selectedSpace.description}</p>
              </div>
              <button
                onClick={() => setSelectedSpace(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            {/* Memory Space Details */}
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-purple-50 p-4 rounded-lg text-center">
                  <Brain className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <p className="text-2xl font-bold text-purple-600">{selectedSpace.memory_count}</p>
                  <p className="text-sm text-purple-700">Memories</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <Image className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <p className="text-2xl font-bold text-blue-600">{selectedSpace.media_count}</p>
                  <p className="text-sm text-blue-700">Media Files</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <Users className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <p className="text-2xl font-bold text-green-600">{selectedSpace.collaborators.length + 1}</p>
                  <p className="text-sm text-green-700">Collaborators</p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg text-center">
                  <Heart className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                  <p className="text-2xl font-bold text-orange-600">{selectedSpace.tags.length}</p>
                  <p className="text-sm text-orange-700">Tags</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-3">Recent Activity</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Camera className="h-5 w-5 text-gray-400" />
                    <p className="text-sm text-gray-700">3 new photos added by Sarah</p>
                    <span className="text-xs text-gray-500">2 hours ago</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-gray-400" />
                    <p className="text-sm text-gray-700">Memory note updated</p>
                    <span className="text-xs text-gray-500">1 day ago</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-gray-400" />
                    <p className="text-sm text-gray-700">Mom joined as collaborator</p>
                    <span className="text-xs text-gray-500">3 days ago</span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <button className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors">
                  Add Memory
                </button>
                <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                  Invite Collaborator
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default MemorySpacesManager;