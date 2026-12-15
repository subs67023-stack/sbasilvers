import { useLanguage } from '../../contexts/LanguageContext';
import { Gem, Users, BarChart3 } from 'lucide-react';

const DashboardStats = ({ stats, loading }) => {
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-xl shadow-md p-6 animate-pulse">
            <div className="h-10 w-10 bg-gray-200 rounded-lg mb-4" />
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-3" />
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-2" />
            <div className="h-3 bg-gray-200 rounded w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  if (!stats || !stats.overview) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8 text-center">
        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
          <BarChart3 className="w-7 h-7" />
        </div>
        <p className="text-gray-600 text-lg font-medium">{t('noStatsAvailable')}</p>
        <p className="text-gray-400 text-sm mt-1">{t('pleaseRefreshData')}</p>
      </div>
    );
  }

  const cards = [
    {
      title: t('totalProducts'),
      value: stats.overview.totalProducts || '0',
      subtitle: t('activeProducts'),
      icon: Gem,
      color: 'from-purple-500 to-purple-600',
    },
    {
      title: t('totalUsers'),
      value: stats.overview.totalUsers || '0',
      subtitle: t('registeredCustomers'),
      icon: Users,
      color: 'from-orange-500 to-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const IconComponent = card.icon;
        return (
          <div
            key={index}
            className={`bg-gradient-to-br ${card.color} text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 p-6 hover:-translate-y-0.5`}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold opacity-90 uppercase tracking-wider">
                {card.title}
              </h3>
              <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
                <IconComponent className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
            </div>

            <p className="text-4xl font-bold mb-1">{card.value}</p>
            <p className="text-xs opacity-85">{card.subtitle}</p>

            <div className="mt-4 h-1 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white/60 rounded-full transition-all duration-1000"
                style={{ width: '75%' }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DashboardStats;
