import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import ProductForm from '../../components/admin/ProductForm';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../utils/api';

const AddProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(!!id);
  const { t } = useLanguage();

  const isEditMode = !!id;

  useEffect(() => {
    if (isEditMode) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/products/${id}`);
      setProduct(response.data.data.product);
    } catch (error) {
      console.error('Failed to fetch product:', error);
      alert(t('failedLoadProduct'));
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      if (isEditMode) {
        await api.put(`/admin/products/${id}`, formData);
        alert(t('productUpdatedSuccess'));
      } else {
        await api.post('/admin/products', formData);
        alert(t('productCreatedSuccess'));
      }
      navigate('/admin/products');
    } catch (error) {
      console.error('Failed to save product:', error);
      alert(error.response?.data?.message || t('failedSaveProduct'));
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-purple-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            {isEditMode ? t('editProduct') : t('addNewProduct')}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            {isEditMode ? t('updateProductDetails') : t('createNewProduct')}
          </p>
        </div>

        {/* Product Form */}
        <ProductForm
          initialData={product}
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </AdminLayout>
  );
};

export default AddProduct;
