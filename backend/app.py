from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import pandas as pd
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
from wordcloud import WordCloud
from transformers import AutoTokenizer, AutoModelForSequenceClassification, pipeline
from collections import Counter
import re
import base64
import io
import os
from datetime import datetime
import random
import requests
import zipfile

app = Flask(__name__)
CORS(app)

# Global değişkenler
sentiment_analyzer = None
twitter_data = None
model_name = "cardiffnlp/twitter-roberta-base-sentiment-latest"

def initialize_models():
    """Modelleri ve verileri yükle"""
    global sentiment_analyzer, twitter_data
    
    try:
        # Cardiff NLP Twitter RoBERTa emotion model yükle
        print("Cardiff NLP Twitter RoBERTa emotion modeli yükleniyor...")
        sentiment_analyzer = pipeline(
            "text-classification", 
            model=model_name, 
            tokenizer=model_name,
            top_k=None
        )
        
        # TweetEval veri setini yükle
        print("TweetEval veri seti yükleniyor...")
        twitter_data = load_tweeteval_data()
        
        print("Model ve veri seti başarıyla yüklendi!")
        
    except Exception as e:
        print(f"Model yükleme hatası: {e}")



def load_tweeteval_data():
    """TweetEval veri setini yükle"""
    try:
        # TweetEval veri setlerini yükle
        train_file = 'data/tweet_eval_sentiment_train.csv'
        test_file = 'data/tweet_eval_sentiment_test.csv'
        validation_file = 'data/tweet_eval_sentiment_validation.csv'
        
        print("TweetEval veri setleri yükleniyor...")
        
        # CSV dosyalarını yükle
        train_df = pd.read_csv(train_file)
        test_df = pd.read_csv(test_file)
        validation_df = pd.read_csv(validation_file)
        
        # Tüm veri setlerini birleştir
        df = pd.concat([train_df, test_df, validation_df], ignore_index=True)
        
        print(f"TweetEval veri setleri yüklendi: Train({len(train_df)}), Test({len(test_df)}), Validation({len(validation_df)})")
        
        # Label'ları sentiment_label'a çevir (0: negative, 1: neutral, 2: positive)
        label_mapping = {0: 'negative', 1: 'neutral', 2: 'positive'}
        df['sentiment_label'] = df['label'].map(label_mapping)
        
        # Eksik sütunları ekle (uyumluluk için)
        df['user'] = ['tweeteval_user_' + str(i) for i in range(len(df))]
        df['retweet_count'] = [random.randint(0, 50) for _ in range(len(df))]
        df['favorite_count'] = [random.randint(0, 100) for _ in range(len(df))]
        df['id'] = range(len(df))
        df['date'] = datetime.now().strftime('%Y-%m-%d')
        df['flag'] = 'NO_QUERY'
        df['target'] = df['label']  # Orijinal label'ı koru
        
        print(f"Toplam {len(df)} TweetEval tweet yüklendi.")
        return df
        
    except Exception as e:
        print(f"TweetEval veri yükleme hatası: {e}")
        return pd.DataFrame()

def analyze_sentiment(text):
    """Cardiff NLP Twitter RoBERTa sentiment model ile duygu analizi yap"""
    try:
        # Metni temizle
        text = re.sub(r'http\S+', '', text)  # URL'leri kaldır
        text = re.sub(r'@\w+', '', text)     # Mention'ları kaldır
        text = re.sub(r'#\w+', '', text)     # Hashtag'leri kaldır
        text = text.strip()
        
        if not text:
            return {'label': 'neutral', 'score': 0.5, 'all_scores': []}
        
        # Model ile analiz yap
        results = sentiment_analyzer(text)
        
        # top_k=None kullandığımızda results bir liste içinde liste döner
        if isinstance(results[0], list):
            results = results[0]
        
        # En yüksek skora sahip sentiment'ı bul
        best_result = max(results, key=lambda x: x['score'])
        
        # Cardiff NLP modeli artık direkt 'positive', 'negative', 'neutral' label'ları kullanıyor
        return {
            'label': best_result['label'],
            'score': best_result['score'],
            'all_scores': results
        }
        
    except Exception as e:
        print(f"Duygu analizi hatası: {e}")
        return {'label': 'neutral', 'score': 0.5, 'all_scores': []}

def create_wordcloud(texts):
    """Kelime bulutu oluştur"""
    try:
        # Metinleri birleştir
        combined_text = ' '.join(texts)
        
        # İngilizce stop words (TweetEval veri seti İngilizce olduğu için)
        english_stopwords = set([
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
            'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
            'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these',
            'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them',
            'my', 'your', 'his', 'her', 'its', 'our', 'their', 'am', 'not', 'no', 'yes', 'so', 'if',
            'as', 'up', 'out', 'down', 'off', 'over', 'under', 'again', 'further', 'then', 'once',
            'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few',
            'more', 'most', 'other', 'some', 'such', 'only', 'own', 'same', 'than', 'too', 'very',
            'just', 'now', 'get', 'got', 'go', 'went', 'come', 'came', 'see', 'saw', 'know', 'knew',
            'think', 'thought', 'take', 'took', 'make', 'made', 'say', 'said', 'tell', 'told', 'give',
            'gave', 'find', 'found', 'work', 'worked', 'call', 'called', 'try', 'tried', 'ask', 'asked',
            'need', 'needed', 'feel', 'felt', 'become', 'became', 'leave', 'left', 'put', 'keep', 'kept',
            'let', 'begin', 'began', 'seem', 'seemed', 'help', 'helped', 'show', 'showed', 'hear', 'heard',
            'play', 'played', 'run', 'ran', 'move', 'moved', 'live', 'lived', 'believe', 'believed',
            'bring', 'brought', 'happen', 'happened', 'write', 'wrote', 'sit', 'sat', 'stand', 'stood',
            'lose', 'lost', 'pay', 'paid', 'meet', 'met', 'include', 'included', 'continue', 'continued',
            'set', 'learn', 'learned', 'change', 'changed', 'lead', 'led', 'understand', 'understood',
            'watch', 'watched', 'follow', 'followed', 'stop', 'stopped', 'create', 'created', 'speak',
            'spoke', 'read', 'spend', 'spent', 'grow', 'grew', 'open', 'opened', 'walk', 'walked',
            'win', 'won', 'offer', 'offered', 'remember', 'remembered', 'love', 'loved', 'consider',
            'considered', 'appear', 'appeared', 'buy', 'bought', 'wait', 'waited', 'serve', 'served',
            'die', 'died', 'send', 'sent', 'expect', 'expected', 'build', 'built', 'stay', 'stayed',
            'fall', 'fell', 'cut', 'reach', 'reached', 'kill', 'killed', 'remain', 'remained'
        ])
        
        # WordCloud oluştur
        wordcloud = WordCloud(
            width=800, 
            height=400, 
            background_color='white',
            stopwords=english_stopwords,
            max_words=100,
            colormap='viridis'
        ).generate(combined_text)
        
        # Resmi base64'e çevir
        img_buffer = io.BytesIO()
        plt.figure(figsize=(10, 5))
        plt.imshow(wordcloud, interpolation='bilinear')
        plt.axis('off')
        plt.tight_layout(pad=0)
        plt.savefig(img_buffer, format='png', bbox_inches='tight', dpi=150)
        plt.close()
        
        img_buffer.seek(0)
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        
        return f"data:image/png;base64,{img_base64}"
        
    except Exception as e:
        print(f"Kelime bulutu oluşturma hatası: {e}")
        return None

def create_sentiment_chart(sentiment_counts):
    """Duygu analizi grafiği oluştur"""
    try:
        plt.figure(figsize=(8, 6))
        colors = ['#ff6b6b', '#4ecdc4', '#45b7d1']
        
        plt.pie(sentiment_counts.values(), 
               labels=sentiment_counts.keys(), 
               autopct='%1.1f%%',
               colors=colors,
               startangle=90)
        
        plt.title('Duygu Dağılımı', fontsize=16, fontweight='bold')
        
        img_buffer = io.BytesIO()
        plt.tight_layout()
        plt.savefig(img_buffer, format='png', bbox_inches='tight', dpi=150)
        plt.close()
        
        img_buffer.seek(0)
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        
        return f"data:image/png;base64,{img_base64}"
        
    except Exception as e:
        print(f"Grafik oluşturma hatası: {e}")
        return None

@app.route('/api/analyze', methods=['POST'])
def analyze_keyword():
    """Anahtar kelime analizi endpoint'i"""
    try:
        data = request.get_json()
        keyword = data.get('keyword', '').lower()
        
        if not keyword:
            return jsonify({'error': 'Anahtar kelime gerekli'}), 400
        
        if twitter_data is None or twitter_data.empty:
            return jsonify({'error': 'TweetEval veri seti yüklenmemiş'}), 500
        
        # Anahtar kelimeyi içeren tweetleri filtrele
        filtered_tweets = twitter_data[twitter_data['text'].str.lower().str.contains(keyword, na=False)]
        
        if filtered_tweets.empty:
            return jsonify({
                'message': 'Bu anahtar kelime için tweet bulunamadı',
                'total_tweets': 0
            })
        
        # Tüm veri seti kullanılıyor
        
        # Duygu analizi yap
        sentiments = []
        for text in filtered_tweets['text']:
            sentiment = analyze_sentiment(text)
            sentiments.append(sentiment)
        
        # Duygu sayılarını hesapla
        sentiment_counts = Counter([s['label'] for s in sentiments])
        
        # En popüler kullanıcıları bul
        user_stats = filtered_tweets.groupby('user').agg({
            'retweet_count': 'sum',
            'favorite_count': 'sum',
            'text': 'count'
        }).sort_values('retweet_count', ascending=False).head(10)
        
        # Kelime bulutu oluştur
        wordcloud_img = create_wordcloud(filtered_tweets['text'].tolist())
        
        # Duygu grafiği oluştur
        sentiment_chart = create_sentiment_chart(sentiment_counts)
        
        # Özet oluştur
        total_tweets = len(filtered_tweets)
        positive_ratio = sentiment_counts.get('positive', 0) / total_tweets * 100
        negative_ratio = sentiment_counts.get('negative', 0) / total_tweets * 100
        neutral_ratio = sentiment_counts.get('neutral', 0) / total_tweets * 100
        
        summary = f"""
        '{keyword}' anahtar kelimesi için {total_tweets} tweet analiz edildi (TweetEval veri seti).
        Genel duygu: %{positive_ratio:.1f} pozitif, %{negative_ratio:.1f} negatif, %{neutral_ratio:.1f} nötr.
        En aktif kullanıcılar arasında {user_stats.index[0] if not user_stats.empty else 'N/A'} öne çıkıyor.
        """
        
        return jsonify({
            'keyword': keyword,
            'dataset': 'TweetEval',
            'total_tweets': total_tweets,
            'sentiment_distribution': dict(sentiment_counts),
            'top_users': user_stats.to_dict('index'),
            'wordcloud': wordcloud_img,
            'sentiment_chart': sentiment_chart,
            'summary': summary.strip(),
            'sample_tweets': filtered_tweets.head(5)[['user', 'text']].to_dict('records')
        })
        
    except Exception as e:
        print(f"Analiz hatası: {e}")
        return jsonify({'error': 'Analiz sırasında hata oluştu'}), 500

@app.route('/', methods=['GET'])
def home():
    """Ana sayfa - Frontend dosyasını göster"""
    frontend_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'frontend', 'simple-frontend.html')
    return send_file(frontend_path)



@app.route('/api/health', methods=['GET'])
def health_check():
    """Sağlık kontrolü endpoint'i"""
    return jsonify({'status': 'OK', 'message': 'API çalışıyor'})

if __name__ == '__main__':
    print("Modeller yükleniyor...")
    initialize_models()
    print("Flask uygulaması başlatılıyor...")
    app.run(debug=True, host='0.0.0.0', port=5000)