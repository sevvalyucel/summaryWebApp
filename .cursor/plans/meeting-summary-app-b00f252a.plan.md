<!-- b00f252a-fb46-408e-83f1-3c5be8e48426 62ce0efe-1b83-453a-a1cc-c4d40c37d355 -->
# Toplantı Notu Özetleme Web Uygulaması

## Genel Bakış

Toplantı ham notlarını Grok AI ile standartlaştırılmış özet, kararlar, aksiyonlar ve e-posta taslağına dönüştüren web uygulaması.

## Teknoloji Stack

### Frontend

- React + TypeScript + Vite
- Tailwind CSS
- React Router
- Axios (API çağrıları)

### Backend

- ASP.NET Core 8.0 Web API
- Entity Framework Core 8.0
- SQLite (dev) → PostgreSQL (prod)
- FluentValidation
- Serilog
- Swashbuckle (Swagger/OpenAPI)

### AI Entegrasyonu

- Grok AI API (HttpClient)

## Proje Yapısı

```
summaryWebApp/
├── frontend/                 # React app
│   ├── src/
│   │   ├── components/      # UI bileşenleri
│   │   ├── pages/           # Ana/Sonuç/Geçmiş sayfaları
│   │   ├── services/        # API client
│   │   ├── types/           # TypeScript tipleri
│   │   └── utils/           # Helper fonksiyonlar
│   ├── package.json
│   └── vite.config.ts
├── backend/                 # ASP.NET Core
│   ├── src/
│   │   ├── Api/             # Web API projesi
│   │   │   ├── Controllers/
│   │   │   ├── Middleware/
│   │   │   └── Program.cs
│   │   ├── Application/     # Business logic
│   │   │   ├── Services/
│   │   │   ├── DTOs/
│   │   │   └── Validators/
│   │   ├── Infrastructure/  # Data access
│   │   │   ├── Data/        # DbContext, Migrations
│   │   │   ├── Repositories/
│   │   │   └── ExternalServices/ # GrokClient
│   │   └── Domain/          # Entities
│   │       └── Entities/
│   └── MeetingSummary.sln
├── docs/
│   └── ProjectPlan.md
└── README.md
```

## Katmanlı Mimari (Backend)

### Domain Katmanı

- `Meeting` entity: Id (Guid), Title, RawNotes, SummaryJson, DecisionsJson, ActionsJson, EmailDraft, CreatedAt, UpdatedAt

### Infrastructure Katmanı

- `ApplicationDbContext`: EF Core context
- `MeetingRepository`: CRUD operations
- `GrokAiClient`: HTTP çağrıları, retry logic

### Application Katmanı

- `MeetingSummaryService`: Grok entegrasyonu, validasyon
- DTOs: `SummarizeRequest`, `SummarizeResponse`, `MeetingDto`
- Validators: FluentValidation rules

### API Katmanı

- `MeetingsController`:
  - POST `/api/meetings/summarize`
  - GET `/api/meetings`
  - GET `/api/meetings/{id}`
  - GET `/api/meetings/{id}/download`

## Veri Modeli

```csharp
public class Meeting
{
    public Guid Id { get; set; }
    public string? Title { get; set; }
    public string RawNotes { get; set; }
    public string SummaryJson { get; set; }      // JSON: string[]
    public string DecisionsJson { get; set; }    // JSON: string[]
    public string ActionsJson { get; set; }      // JSON: Action[]
    public string EmailDraft { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

// Action model (JSON serialize edilecek)
public class ActionItem
{
    public string Assignee { get; set; }
    public string Action { get; set; }
    public string? DueDate { get; set; }
}
```

## API Endpoints

### POST /api/meetings/summarize

Request:

```json
{
  "rawNotes": "string",
  "title": "string (optional)"
}
```

Response:

```json
{
  "meetingId": "guid",
  "summary": ["madde1", "madde2", ...],
  "decisions": ["karar1", "karar2", ...],
  "actions": [{"assignee": "...", "action": "...", "dueDate": "..."}],
  "emailDraft": "string"
}
```

### GET /api/meetings

Response: Meeting listesi (metadata)

### GET /api/meetings/{id}

Response: Tek meeting detayı

### GET /api/meetings/{id}/download

Response: text/plain (.txt dosyası)

## Grok AI Entegrasyonu

### Prompt Yapısı

```
Sen bir toplantı notu asistanısın. Aşağıdaki ham toplantı notunu analiz et ve şu formatta çıktı ver:

1. YÖNETİCİ ÖZETİ (5 madde, numaralı)
2. KARARLAR (madde madde)
3. AKSİYONLAR (Sorumlu - Aksiyon - Hedef Tarih)
4. E-POSTA TASLAĞI (konu, gövde, özet)

JSON formatında döndür:
{
  "summary": string[],
  "decisions": string[],
  "actions": [{assignee, action, dueDate}],
  "emailDraft": string
}
```

### Yapılandırma

- API Key: User Secrets (dev) / Environment Variables (prod)
- Timeout: 30s
- Retry: 2 deneme, exponential backoff

## Güvenlik

- CORS: Frontend origin'e izin
- API Key yönetimi: IOptions pattern
- Input validation: FluentValidation
- Rate limiting: AspNetCoreRateLimit middleware
- Request size limit: 50KB (uzun notlar için)

## Frontend Sayfaları

### 1. Ana Sayfa (/)

- Textarea: Ham not girişi
- Input: Başlık (opsiyonel)
- Button: "Özetle" (Grok API çağrısı)
- Loading state

### 2. Sonuç Sayfası (/result/{id})

- Yönetici Özeti (5 madde)
- Kararlar bölümü
- Aksiyonlar (tablo: Sorumlu, Aksiyon, Tarih)
- E-posta Taslağı (copy-to-clipboard button)
- Buttons: "TXT İndir", "Yeni Özet"

### 3. Geçmiş Sayfası (/history)

- Liste: Tüm toplantılar (tarih, başlık)
- Tıklama → detay sayfası

## Implementation Steps

### Faz 1: Proje İskeleti

- Backend solution oluştur (clean architecture)
- Frontend Vite + React + TS kurulumu
- Git repo ve .gitignore
- README ve temel dokümantasyon

### Faz 2: Backend Core

- Domain entities
- EF Core DbContext ve migrations
- Repository pattern
- API controllers (boş endpoint'ler)
- Swagger yapılandırması

### Faz 3: Grok Entegrasyonu

- GrokAiClient servisi
- MeetingSummaryService
- DTO ve validators
- Error handling ve retry logic

### Faz 4: Frontend Core

- Sayfa yapısı ve routing
- API service client
- Ana sayfa formu
- Sonuç sayfası UI

### Faz 5: Gelişmiş Özellikler

- TXT export endpoint
- Geçmiş listesi
- Copy-to-clipboard
- Loading states ve error handling

### Faz 6: Polish

- Responsive tasarım (Tailwind)
- Form validasyonu
- Toast notifications
- PostgreSQL migration hazırlığı

## Gereksinimler

### Development

- .NET 8.0 SDK
- Node.js 18+
- SQLite
- Grok API key

### Production (opsiyonel)

- PostgreSQL 14+
- Azure App Service / Docker
- Environment variables

## Riskler ve Önlemler

**Risk**: Grok API yanıt formatı tutarsız

**Önlem**: Katı validasyon, fallback mesajları, retry

**Risk**: Uzun notlarda yüksek token maliyeti

**Önlem**: Karakter limiti (50KB), kullanıcı uyarısı

**Risk**: Rate limiting

**Önlem**: Frontend throttling, backend queue (gelecek)

## Başarı Kriterleri

- Ham not → 5 maddelik özet + kararlar + aksiyonlar + e-posta
- 2 tık ile .txt indirme
- Geçmiş listesi ve detay görüntüleme
- Responsive, modern UI
- API dokümantasyonu (Swagger)

### To-dos

- [ ] Backend solution yapısı oluştur (clean architecture, 4 katman)
- [ ] Frontend Vite + React + TypeScript + Tailwind kurulumu
- [ ] Domain katmanı: Meeting entity ve ActionItem modeli
- [ ] EF Core DbContext, SQLite yapılandırması ve initial migration
- [ ] MeetingsController ve boş endpoint'ler, Swagger yapılandırması
- [ ] GrokAiClient servisi: HttpClient, retry logic, prompt engineering
- [ ] MeetingSummaryService: business logic, DTO, FluentValidation
- [ ] Controller endpoint'leri implementasyonu (CRUD + summarize)
- [ ] React sayfaları: Ana/Sonuç/Geçmiş, routing, API service
- [ ] TXT dosya indirme endpoint ve frontend entegrasyonu
- [ ] Tailwind styling, responsive tasarım, loading states, error handling