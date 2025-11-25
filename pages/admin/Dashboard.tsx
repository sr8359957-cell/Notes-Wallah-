
import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FileText, TrendingUp, Users, Clock, Plus, Image as ImageIcon, Save, Check, UploadCloud, Trash2, Eye, EyeOff, BarChart2, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { uploadFileToStorage } from '../../services/mockBackend';
import { Banner } from '../../types';

const Dashboard: React.FC = () => {
  const { notes, banners, setBanners, polls } = useApp();
  const navigate = useNavigate();

  // Banner State
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Calc Stats
  const totalNotes = notes.length;
  const subjectsCount = notes.reduce((acc, note) => {
    acc[note.subject] = (acc[note.subject] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.keys(subjectsCount).map(subject => ({
    name: subject,
    value: subjectsCount[subject]
  }));

  const recentUploads = notes.length > 0 ? 5 : 0; // Mock metric

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  const handleAddBanner = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsUploadingBanner(true);
      
      try {
        const imageUrl = await uploadFileToStorage(file, 'image');
        const newBanner: Banner = {
            id: Date.now().toString(),
            imageUrl,
            active: true
        };
        setBanners([...banners, newBanner]);
      } catch (error: any) {
        console.error("Failed to upload banner", error);
        alert(error.message || "Failed to upload banner image. Please try another file.");
      } finally {
        setIsUploadingBanner(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteBanner = (id: string) => {
    if (window.confirm("Are you sure you want to delete this banner?")) {
        setBanners(banners.filter(b => b.id !== id));
    }
  };

  const toggleBannerActive = (id: string) => {
      setBanners(banners.map(b => 
          b.id === id ? { ...b, active: !b.active } : b
      ));
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto w-full">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Dashboard Overview</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        
        {/* Total Notes Card with Action */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-between">
            <div className="flex items-center mb-4">
                <div className="bg-blue-500 p-3 rounded-lg text-white mr-4">
                    <FileText size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Notes</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalNotes}</p>
                </div>
            </div>
            <button 
                onClick={() => navigate('/admin/upload')}
                className="w-full mt-auto flex items-center justify-center px-4 py-2 border border-transparent text-xs font-medium rounded-lg text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:hover:bg-blue-900/30 transition-colors"
            >
                <Plus size={14} className="mr-1" />
                Upload PDF
            </button>
        </div>

        {/* Total Downloads */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center">
            <div className="bg-green-500 p-3 rounded-lg text-white mr-4">
                <TrendingUp size={24} />
            </div>
            <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Downloads</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">1.2k</p>
            </div>
        </div>

        {/* Active Students */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center">
            <div className="bg-purple-500 p-3 rounded-lg text-white mr-4">
                <Users size={24} />
            </div>
            <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Active Students</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">850</p>
            </div>
        </div>

        {/* Active Polls Card with Action */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-between">
            <div className="flex items-center mb-4">
                <div className="bg-amber-500 p-3 rounded-lg text-white mr-4">
                    <BarChart2 size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Active Polls</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{polls.length}</p>
                </div>
            </div>
            <button 
                onClick={() => navigate('/admin/polls')}
                className="w-full mt-auto flex items-center justify-center px-4 py-2 border border-transparent text-xs font-medium rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-300 dark:hover:bg-amber-900/30 transition-colors"
            >
                <BarChart2 size={14} className="mr-1" />
                Manage Polls
            </button>
        </div>

        {/* Recent Uploads */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center">
            <div className="bg-orange-500 p-3 rounded-lg text-white mr-4">
                <Clock size={24} />
            </div>
            <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Recent Uploads</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{recentUploads}</p>
            </div>
        </div>

      </div>

      {/* Banner Settings Card - Placed prominently */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
                <div className="bg-indigo-100 dark:bg-indigo-900/30 p-2 rounded-lg text-indigo-600 dark:text-indigo-400">
                    <ImageIcon size={20} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Website Banners</h3>
            </div>
            <div>
                <label 
                    htmlFor="new-banner-upload"
                    className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer transition-colors ${isUploadingBanner ? 'opacity-70 cursor-wait' : ''}`}
                >
                    {isUploadingBanner ? (
                        <>
                          <Loader2 className="animate-spin mr-2" size={16} />
                          Uploading...
                        </>
                    ) : (
                        <>
                            <Plus size={16} className="mr-2" />
                            Add Banner
                        </>
                    )}
                </label>
                <input 
                    id="new-banner-upload" 
                    type="file" 
                    className="sr-only" 
                    accept="image/*" 
                    ref={fileInputRef} 
                    onChange={handleAddBanner}
                    disabled={isUploadingBanner} 
                />
            </div>
        </div>
        
        {banners.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 dark:bg-gray-700/30 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No banners</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Upload an image to feature it on the homepage.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {banners.map((banner, index) => (
                    <div key={banner.id} className={`group relative bg-gray-50 dark:bg-gray-700/30 rounded-xl overflow-hidden border transition-shadow hover:shadow-md ${banner.active ? 'border-green-200 dark:border-green-800' : 'border-gray-200 dark:border-gray-700'}`}>
                        <div className="aspect-video relative overflow-hidden bg-gray-200 dark:bg-gray-800">
                            <img 
                                src={banner.imageUrl} 
                                alt={`Banner ${index + 1}`} 
                                className={`w-full h-full object-cover transition-opacity ${banner.active ? 'opacity-100' : 'opacity-50 grayscale'}`}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/e2e8f0/475569.png?text=Broken+Image';
                                }}
                            />
                            <div className="absolute top-2 left-2 bg-black/50 backdrop-blur-sm text-white text-xs px-2 py-1 rounded">
                                Slide {index + 1}
                            </div>
                        </div>
                        
                        <div className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className={`inline-block w-2 h-2 rounded-full ${banner.active ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {banner.active ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                            
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => toggleBannerActive(banner.id)}
                                    className={`p-1.5 rounded-full transition-colors ${banner.active ? 'text-gray-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20' : 'text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'}`}
                                    title={banner.active ? "Disable Banner" : "Enable Banner"}
                                >
                                    {banner.active ? <Eye size={18} /> : <EyeOff size={18} />}
                                </button>
                                <button
                                    onClick={() => handleDeleteBanner(banner.id)}
                                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-red-900/20 rounded-full transition-colors"
                                    title="Delete Banner"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1 */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Notes by Subject</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pieData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                  cursor={{fill: 'transparent'}}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2 */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Subject Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
