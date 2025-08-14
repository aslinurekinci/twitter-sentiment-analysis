# Twitter Duygu Analizi Projesi

Bu proje, kullanıcının girdiği anahtar kelimelere göre Twitter benzeri verilerde duygu analizi yapan ve sonuçları görselleştiren bir web uygulamasıdır.

## Özellikler

- 🔍 Anahtar kelime bazlı veri analizi
- 😊 Duygu analizi (Pozitif/Negatif/Nötr)
- 📊 İnteraktif grafikler ve görselleştirmeler
- ☁️ Kelime bulutu oluşturma
- 👥 Popüler kullanıcı tweetleri
- 📝 Otomatik özet oluşturma

## Teknolojiler

### Backend
- Python Flask
- Hugging Face Transformers
- Pandas, NumPy
- Matplotlib, Seaborn
- WordCloud
- NLTK

### Frontend
- React.js
- Chart.js / Recharts
- Material-UI / Tailwind CSS
- Axios

## Kurulum

### Backend
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## Kullanım

1. Web uygulamasını açın
2. Analiz etmek istediğiniz anahtar kelimeyi girin
3. Sonuçları grafikler ve görselleştirmelerle inceleyin