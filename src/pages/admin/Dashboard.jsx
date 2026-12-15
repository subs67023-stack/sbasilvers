import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import DashboardStats from '../../components/admin/DashboardStats';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../utils/api';
import {
  RefreshCw,
  Store,
  ShoppingCart,
  Package,
  BarChart3,
  ArrowRight,
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await api.get('/admin/dashboard');
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {t('dashboardTitle')}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              {t('dashboardSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => fetchDashboardStats(true)}
            disabled={refreshing}
            className="self-start sm:self-auto px-4 py-2.5 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 transition-colors disabled:opacity-50 inline-flex items-center gap-2 shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? t('refreshing') : t('refreshData')}</span>
          </button>
        </div>

        {/* Billing Systems - Wholesale & Production */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/wholesale"
            className="group bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 flex items-start justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                <Store className="w-6 h-6 text-white" strokeWidth={2} />
              </div>
              <h3 className="font-bold text-xl mb-1">{t('wholesaleTitle')}</h3>
              <p className="text-purple-100 text-sm">{t('wholesaleSubtitle')}</p>
            </div>
            <ArrowRight className="w-5 h-5 text-white/75 group-hover:translate-x-1 transition-transform mt-1" />
          </Link>

          <Link
            to="/regular"
            className="group bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 flex items-start justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                <ShoppingCart className="w-6 h-6 text-white" strokeWidth={2} />
              </div>
              <h3 className="font-bold text-xl mb-1">{t('productionTitle')}</h3>
              <p className="text-green-100 text-sm">{t('productionSubtitle')}</p>
            </div>
            <ArrowRight className="w-5 h-5 text-white/75 group-hover:translate-x-1 transition-transform mt-1" />
          </Link>
        </div>

        {/* Category Breakdown */}
        {!loading && stats?.categoryBreakdown && (
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              {t('categoryBreakdown')}
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {t('colCategory')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {t('colProducts')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {t('colTotalSilverWeight')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {t('colAvgWeightPerProduct')}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stats.categoryBreakdown.map((cat) => (
                    <tr key={cat.categoryId} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                          {cat.categoryName}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                        {cat.productCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {cat.totalSilverWeight} g
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {cat.productCount > 0
                          ? (parseFloat(cat.totalSilverWeight) / cat.productCount).toFixed(2)
                          : '0.00'}{' '}
                        g
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* KPI Stats Cards */}
        <DashboardStats stats={stats} loading={loading} />

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            to="/admin/products"
            className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5"
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3">
              <Package className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <h3 className="font-bold text-lg mb-1">{t('manageProductsTitle')}</h3>
            <p className="text-blue-100 text-sm">{t('manageProductsSubtitle')}</p>
          </Link>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3">
              <BarChart3 className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <h3 className="font-bold text-lg mb-1">{t('viewAnalyticsTitle')}</h3>
            <p className="text-orange-100 text-sm">{t('viewAnalyticsSubtitle')}</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
