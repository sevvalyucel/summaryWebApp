import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService, type SummarizeRequest } from '../services/api';

const HomePage: React.FC = () => {
  const [title, setTitle] = useState('');
  const [rawNotes, setRawNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!rawNotes.trim()) {
      setError('Lütfen toplantı notlarını girin');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const request: SummarizeRequest = {
        title: title.trim() || undefined,
        rawNotes: rawNotes.trim(),
      };

      const response = await apiService.summarizeMeeting(request);
      
      // Navigate to result page with the meeting ID
      navigate(`/result/${response.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Toplantı Notu Özetleme
          </h1>
          <p className="text-lg text-gray-600">
            Ham toplantı notlarınızı yapıştırın, AI ile özetleyelim
          </p>
        </div>

        <div className="bg-white shadow-lg rounded-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Toplantı Başlığı (Opsiyonel)
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Örn: Haftalık Proje Toplantısı"
              />
            </div>

            <div>
              <label htmlFor="rawNotes" className="block text-sm font-medium text-gray-700 mb-2">
                Ham Toplantı Notları *
              </label>
              <textarea
                id="rawNotes"
                value={rawNotes}
                onChange={(e) => setRawNotes(e.target.value)}
                rows={12}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Toplantı notlarınızı buraya yapıştırın..."
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => navigate('/history')}
                className="text-gray-600 hover:text-gray-800 font-medium"
              >
                ← Geçmiş Toplantılar
              </button>

              <button
                type="submit"
                disabled={isLoading || !rawNotes.trim()}
                className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Özetleniyor...' : 'Özetle'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
