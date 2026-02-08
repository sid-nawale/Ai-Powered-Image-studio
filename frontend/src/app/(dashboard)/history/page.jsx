// frontend/src/app/(dashboard)/history/page.jsx
'use client';

import { useState, useEffect } from 'react';
import { History, Download, Trash2, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import { getImageUrl } from '@/lib/utils';
import LoadingSpinner from '@/components/LoadingSpinner';

const styles = {
  card: 'bg-white rounded-xl border border-gray-200 shadow-sm',
  cardHover:
    'bg-white rounded-xl border border-gray-200 shadow-sm transition-all duration-200 transform hover:shadow-md hover:border-gray-300 hover:-translate-y-1',
  badgePrimary:
    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700',
  btnSecondary:
    'inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-400 text-sm',
};

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/history?page=${page}&limit=12`);
      // support different response shapes safely:
      const hist = (res?.data?.data?.history) || (res?.data?.history) || [];
      const pag = (res?.data?.data?.pagination) || (res?.data?.pagination) || null;
      setHistory(Array.isArray(hist) ? hist : []);
      setPagination(pag);
    } catch (error) {
      console.error('Failed to fetch history', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await api.delete(`/history/${id}`);
      // optimistic local update instead of refetch
      setHistory((prev) => prev.filter((i) => i._id !== id));
      // update pagination total if present
      setPagination((p) => (p ? { ...p, total: Math.max(0, (p.total || 1) - 1) } : p));
    } catch (error) {
      alert('Failed to delete');
    }
  };

  const formatOperationType = (type) => {
    if (!type) return 'Unknown';
    return type
      .split(/[-_\s]/)
      .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : ''))
      .join(' ');
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // fallback total: prefer pagination.total, otherwise current array length
  const totalImages = pagination?.total ?? history.length ?? 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
            <History className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Image History</h1>
            <p className="text-gray-600">{totalImages} total images</p>
          </div>
        </div>
      </div>

      {history.length === 0 ? (
        <div className={`${styles.card} p-12 text-center`}>
          <div className="inline-flex items-center justify-center p-4 bg-gray-100 rounded-full mb-4">
            <ImageIcon className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No images yet</h3>
          <p className="text-gray-600 mb-6">Start creating amazing images with our AI tools!</p>
          <a
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 shadow-sm hover:shadow-md"
          >
            Explore Tools
          </a>
        </div>
      ) : (
        <>
          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {history.map((item, idx) => {
              // Determine which URL to display and download. Support different field names from the API:
              const imageSrc = getImageUrl(
                item.thumbnail ||
                  item.processedImage ||
                  item.originalImage ||
                  item.url ||
                  ''
              );
              const downloadUrl = getImageUrl(
                item.processedImage || item.originalImage || item.url || ''
              );
              const altText = item.alt || `${formatOperationType(item.operationType)} image`;
              const createdAt = item.createdAt ? new Date(item.createdAt) : null;
              const dateString = createdAt
                ? createdAt.toLocaleDateString('en-IN', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    timeZone: 'Asia/Kolkata',
                  })
                : 'Unknown date';

              return (
                <div
                  key={item._id || idx}
                  className={`${styles.cardHover} p-0 overflow-hidden group animate-slide-up`}
                  style={{ animationDelay: `${idx * 0.03}s` }}
                >
                  {/* Image */}
                  <div className="relative aspect-square bg-gray-100 overflow-hidden">
                    {imageSrc ? (
                      <img
                        src={imageSrc}
                        alt={altText}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <ImageIcon className="h-12 w-12" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-3 left-3 right-3 flex gap-2">
                        <a
                          href={downloadUrl || imageSrc}
                          download
                          className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg font-medium bg-white/90 backdrop-blur-sm hover:bg-white text-gray-900 text-sm"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </a>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(item._id);
                          }}
                          className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg font-medium bg-red-500/90 backdrop-blur-sm hover:bg-red-600 text-white text-sm"
                          type="button"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className={styles.badgePrimary + ' text-xs'}>
                        {formatOperationType(item.operationType)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{dateString}</p>
                    {/* show format/settings if present */}
                    {item.settings && (
                      <p className="text-xs text-gray-400 mt-2">
                        {item.settings.format ? `Format: ${item.settings.format}` : null}{' '}
                        {item.settings.quality ? `• Quality: ${item.settings.quality}` : null}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className={`${styles.card} p-4`}>
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Page {page} of {pagination.totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className={styles.btnSecondary}
                    type="button"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  <button
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    disabled={page === pagination.totalPages}
                    className={styles.btnSecondary}
                    type="button"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
