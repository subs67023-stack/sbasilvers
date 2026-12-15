import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../../contexts/LanguageContext';
import { PlusCircle, BarChart3, FileText, Users, TrendingUp } from 'lucide-react';

import CreateRegularSale from '../../components/regularBilling/CreateRegularSale';
import RegularSalesList from '../../components/regularBilling/RegularSalesList';
import RegisteredUsersList from '../../components/regularBilling/RegisteredUsersList';
import DailyRegularAnalysis from '../../components/regularBilling/DailyRegularAnalysis';
import SilverRatesSection from '../../components/billing/SilverRatesSection'; // Shared
import api from '../../utils/api';

const RegularBillingDashboard = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('create');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/regular-billing/stats');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const tabs = [
    { id: 'create', label: t('tabCreateSale'), icon: PlusCircle },
    { id: 'daily', label: t('tabDailyAnalysis'), icon: BarChart3 },
    { id: 'sales', label: t('tabSalesList'), icon: FileText },
    { id: 'users', label: t('tabRegisteredUsers'), icon: Users },
    { id: 'rates', label: t('tabSilverRates'), icon: TrendingUp }
  ];

  return (
    
      <div className="space-y-6">
        {/* Header with Stats */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-green-600 to-teal-600 rounded-xl shadow-lg p-6 text-white"
        >
          <h1 className="text-3xl font-bold mb-4">{t('regularBillingSystem')}</h1>
          
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <motion.div whileHover={{ scale: 1.05 }} className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <p className="text-sm opacity-90">{t('totalSales')}</p>
                <p className="text-2xl font-bold">{stats.totalSales}</p>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <p className="text-sm opacity-90">{t('salesAmount')}</p>
                <p className="text-2xl font-bold">₹{parseFloat(stats.totalSalesAmount).toLocaleString()}</p>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <p className="text-sm opacity-90">{t('totalSilver')}</p>
                <p className="text-2xl font-bold">{parseFloat(stats.totalSilverWeight || 0).toFixed(2)} g</p>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <p className="text-sm opacity-90">{t('pendingBalance')}</p>
                <p className="text-2xl font-bold">₹{parseFloat(stats.pendingBalance).toLocaleString()}</p>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <p className="text-sm opacity-90">{t('totalUsers')}</p>
                <p className="text-2xl font-bold">{stats.totalUsers}</p>
              </motion.div>
            </div>
          )}
        </motion.div>

        {/* Tabs Navigation */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="flex border-b overflow-x-auto">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-6 py-4 font-semibold transition-all duration-300 relative whitespace-nowrap inline-flex items-center justify-center gap-2 ${
                  activeTab === tab.id
                    ? 'text-green-600'
                    : 'text-gray-600 hover:text-green-500 hover:bg-gray-50'
                }`}
              >
                <IconComponent className="w-5 h-5" />
                <span>{tab.label}</span>
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTabRegular"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-green-600"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {activeTab === 'create' && <CreateRegularSale onSaleCreated={fetchStats} />}
                {activeTab === 'daily' && <DailyRegularAnalysis />}
                {activeTab === 'sales' && <RegularSalesList />}
                {activeTab === 'users' && <RegisteredUsersList />}
                {activeTab === 'rates' && <SilverRatesSection />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
   
  );
};

export default RegularBillingDashboard;
