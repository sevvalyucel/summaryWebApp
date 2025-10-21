import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiService, type Meeting } from '../services/api';

const ResultPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (!id) {
      setError('Geçersiz toplantı ID');
      setIsLoading(false);
      return;
    }

    const fetchMeeting = async () => {
      try {
        const data = await apiService.getMeeting(id);
        setMeeting(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Toplantı yüklenemedi');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMeeting();
  }, [id]);

  const handleDownload = async () => {
    if (!id) return;

    setIsDownloading(true);
    try {
      const blob = await apiService.downloadMeeting(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meeting_${meeting?.createdAt || 'unknown'}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İndirme hatası');
    } finally {
      setIsDownloading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Toplantı yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !meeting) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Hata</h2>
          <p className="text-gray-600 mb-4">{error || 'Toplantı bulunamadı'}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:text-blue-800 font-medium mb-4"
          >
            ← Yeni Özet
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            {meeting.title || 'Başlıksız Toplantı'}
          </h1>
          <p className="text-gray-600 mt-2">
            {new Date(meeting.createdAt).toLocaleDateString('tr-TR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>

        <div className="grid gap-6">
          {/* Yönetici Özeti */}
          <div className="bg-white shadow-lg rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Yönetici Özeti</h2>
            <div className="space-y-2">
              {JSON.parse(meeting.summaryJson).length > 0 ? (
                JSON.parse(meeting.summaryJson).map((item: string, index: number) => (
                  <p key={index} className="text-gray-700">{index + 1}. {item}</p>
                ))
              ) : (
                <p className="text-gray-500 italic">AI ile oluşturulacak...</p>
              )}
            </div>
          </div>

          {/* Kararlar */}
          <div className="bg-white shadow-lg rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Kararlar</h2>
            <div className="space-y-2">
              {JSON.parse(meeting.decisionsJson).length > 0 ? (
                JSON.parse(meeting.decisionsJson).map((item: string, index: number) => (
                  <p key={index} className="text-gray-700">• {item}</p>
                ))
              ) : (
                <p className="text-gray-500 italic">AI ile oluşturulacak...</p>
              )}
            </div>
          </div>

          {/* Aksiyonlar */}
          <div className="bg-white shadow-lg rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Aksiyonlar</h2>
            <div className="space-y-3">
              {JSON.parse(meeting.actionsJson).length > 0 ? (
                JSON.parse(meeting.actionsJson).map((action: any, index: number) => (
                  <div key={index} className="border-l-4 border-blue-200 pl-4">
                    <p className="font-medium text-gray-900">{action.assignee}</p>
                    <p className="text-gray-700">{action.action}</p>
                    {action.dueDate && (
                      <p className="text-sm text-gray-500">Tarih: {action.dueDate}</p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-500 italic">AI ile oluşturulacak...</p>
              )}
            </div>
          </div>

          {/* E-posta Taslağı */}
          <div className="bg-white shadow-lg rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">E-posta Taslağı</h2>
              <button
                onClick={() => copyToClipboard(meeting.emailDraft)}
                className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-md"
              >
                Kopyala
              </button>
            </div>
            <div className="bg-gray-50 p-4 rounded-md">
              {meeting.emailDraft ? (
                <pre className="whitespace-pre-wrap text-gray-700">{meeting.emailDraft}</pre>
              ) : (
                <p className="text-gray-500 italic">AI ile oluşturulacak...</p>
              )}
            </div>
          </div>

          {/* İndirme Butonu */}
          <div className="flex justify-center">
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="bg-green-600 text-white px-6 py-3 rounded-md font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isDownloading ? 'İndiriliyor...' : 'TXT Dosyası İndir'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
