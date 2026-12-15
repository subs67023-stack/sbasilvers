import React, { useState, useEffect } from 'react';
import WholesaleDashboard from './WholesaleDashboard';
import api from '../../utils/api';
import { BarChart3, Gem, CircleDollarSign, Users, ShoppingBag, Banknote } from 'lucide-react';

const WholesaleHome = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalSilver: 0,
    totalAmount: 0,
    totalCustomers: 0,
    productBillingSales: 0 // New Stat
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch sales data
      const salesResponse = await api.get('/billing/sales');
      const sales = salesResponse.data.data || [];
      const totalSales = sales.length;

      // Fetch customers
      const customersResponse = await api.get('/billing/customers');
      const totalCustomers = customersResponse.data.data?.length || 0;

      // Fetch Jama/Kharch Silver data
      const silverJamaResponse = await api.get('/wholesale-jama-kharch/silver?type=JAMA');
      const silverKharchaResponse = await api.get('/wholesale-jama-kharch/silver?type=KHARCHA');

      const jamaTransactions = silverJamaResponse.data.data || [];
      const kharchaTransactions = silverKharchaResponse.data.data || [];

      // Calculate total silver: JAMA (+) minus KHARCHA (-)
      const totalJamaSilver = jamaTransactions.reduce((sum, txn) =>
        sum + parseFloat(txn.silverWeight || 0), 0
      );
      const totalKharchaSilver = kharchaTransactions.reduce((sum, txn) =>
        sum + parseFloat(txn.silverWeight || 0), 0
      );
      const totalSilver = totalJamaSilver - totalKharchaSilver;

      // Fetch Jama/Kharch Cash data
      const cashJamaResponse = await api.get('/wholesale-jama-kharch/cash?type=JAMA');
      const cashKharchaResponse = await api.get('/wholesale-jama-kharch/cash?type=KHARCHA');

      const jamaCashTransactions = cashJamaResponse.data.data || [];
      const kharchaCashTransactions = cashKharchaResponse.data.data || [];

      // Calculate total amount: JAMA (+) minus KHARCHA (-)
      const totalJamaAmount = jamaCashTransactions.reduce((sum, txn) =>
        sum + parseFloat(txn.amount || 0), 0
      );
      const totalKharchaAmount = kharchaCashTransactions.reduce((sum, txn) =>
        sum + parseFloat(txn.amount || 0), 0
      );
      const totalAmount = totalJamaAmount - totalKharchaAmount;

      // Fetch Product Billing Stats (Quick Count)
      const productSalesRes = await api.get('/product-billing/sales?limit=1');
      const productBillingSales = productSalesRes.data.pagination?.total || 0;

      setStats({
        totalSilver,
        totalAmount,
        totalCustomers,
        productBillingSales
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const statCards = [
    {
      title: 'Total Sales',
      value: stats.totalSales,
      icon: <BarChart3 className="w-5 h-5 inline-block" />,
      color: 'blue',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-600'
    },
    {
      title: 'Total Silver',
      value: `${stats.totalSilver.toFixed(3)}g`,
      icon: <Gem className="w-5 h-5 inline-block" />,
      color: 'purple',
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-600'
    },
    {
      title: 'Total Amount',
      value: `₹${stats.totalAmount.toFixed(2)}`,
      icon: <CircleDollarSign className="w-5 h-5 inline-block" />,
      color: 'green',
      bgColor: 'bg-green-100',
      textColor: 'text-green-600'
    },
    {
      title: 'Total Customers',
      value: stats.totalCustomers,
      icon: <Users className="w-5 h-5 inline-block" />,
      color: 'orange',
      bgColor: 'bg-orange-100',
      textColor: 'text-orange-600'
    },
    {
      title: 'Product Bills',
      value: stats.productBillingSales,
      icon: <ShoppingBag className="w-5 h-5 inline-block" />,
      color: 'teal',
      bgColor: 'bg-teal-100',
      textColor: 'text-teal-600'
    }
  ];

  return (
    <WholesaleDashboard>
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Wholesale Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {statCards.map((card, index) => (
            <div
              key={index}
              className={`${card.bgColor} rounded-lg shadow-md p-6 transform transition-all hover:scale-105`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl">{card.icon}</span>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-2">{card.title}</h3>
              <p className={`text-3xl font-bold ${card.textColor}`}>{card.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/wholesale/billing"
              className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <span className="text-2xl"><CircleDollarSign className="w-4 h-4 inline-block" /></span>
              <span className="font-medium">Create New Sale</span>
            </a>
            <a
              href="/wholesale/jama-kharch-silver"
              className="flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <span className="text-2xl"><Gem className="w-4 h-4 inline-block" /></span>
              <span className="font-medium">Jama/Kharch Silver</span>
            </a>
            <a
              href="/wholesale/jama-kharch-cash"
              className="flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            >
              <span className="text-2xl"><Banknote className="w-4 h-4 inline-block" /></span>
              <span className="font-medium">Jama/Kharch Cash</span>
            </a>
            <a
              href="/wholesale/product-billing"
              className="flex items-center gap-3 p-4 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors"
            >
              <span className="text-2xl"><ShoppingBag className="w-4 h-4 inline-block" /></span>
              <span className="font-medium">Product Billing</span>
            </a>
          </div>
        </div>
      </div>
    </WholesaleDashboard>
  );
};

export default WholesaleHome;
