import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Crown,
  LayoutDashboard,
  Gem,
  LogOut,
  Sparkles,
  Globe,
  Menu,
  X,
} from 'lucide-react';

const AdminLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/admin', label: t('navDashboard'), icon: LayoutDashboard, exact: true },
    { path: '/admin/products', label: t('navProducts'), icon: Gem },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Top Navigation */}
      <nav className="bg-white shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                aria-label="Toggle navigation"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link to="/admin" className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600">
                  <Crown className="w-5 h-5" strokeWidth={2} />
                </div>
                <div className="flex items-center">
                  <span className="text-xl font-bold text-gray-900 tracking-tight">
                    {t('brandName')}
                  </span>
                  <span className="ml-2 px-2.5 py-0.5 bg-purple-600 text-white text-xs font-bold rounded-md tracking-wide">
                    {t('adminBadge')}
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              {/* Language Switcher */}
              <div
                className="inline-flex items-center bg-gray-100 rounded-lg p-1 border border-gray-200"
                role="group"
                aria-label={t('language')}
              >
                <Globe className="w-4 h-4 text-gray-500 ml-2 mr-1.5 hidden sm:block" />
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                    language === 'en'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {t('english')}
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('mr')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                    language === 'mr'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {t('marathi')}
                </button>
              </div>

              <span className="text-sm text-gray-600 hidden md:block">
                {t('welcome')}, <strong className="text-gray-900">{user?.firstName}</strong>
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-sm"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">{t('logout')}</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 relative">
        {/* Mobile Backdrop */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-20 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-20 w-64 bg-white shadow-lg flex flex-col justify-between min-h-[calc(100vh-4rem)] transform transition-transform duration-200 ease-in-out ${
            mobileMenuOpen ? 'translate-x-0 top-16' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <nav className="p-4 space-y-1.5">
            {menuItems.map((item) => {
              const isActive = item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);
              const IconComponent = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-md'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <IconComponent className="w-5 h-5 flex-shrink-0" strokeWidth={2} />
                  <span className="font-semibold text-sm">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-200">
            <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
              <p className="text-xs font-medium text-gray-500 mb-1">{t('quickStats')}</p>
              <p className="text-sm font-bold text-gray-900">{t('adminPanelVersion')}</p>
              <p className="flex items-center gap-1.5 text-xs text-purple-600 mt-2 font-semibold">
                <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{t('dualBillingSystem')}</span>
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
