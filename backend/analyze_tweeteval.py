import pandas as pd

# TweetEval veri setlerini yükle
train_df = pd.read_csv('data/tweet_eval_sentiment_train.csv')
test_df = pd.read_csv('data/tweet_eval_sentiment_test.csv')
validation_df = pd.read_csv('data/tweet_eval_sentiment_validation.csv')

print('=== TweetEval Veri Seti İstatistikleri ===')
print(f'Train set: {len(train_df)} tweet')
print(f'Test set: {len(test_df)} tweet')
print(f'Validation set: {len(validation_df)} tweet')
print(f'Toplam: {len(train_df) + len(test_df) + len(validation_df)} tweet')

print('\n=== Label Dağılımı (Train) ===')
print('0 (Negative):', train_df[train_df['label'] == 0].shape[0])
print('1 (Neutral):', train_df[train_df['label'] == 1].shape[0])
print('2 (Positive):', train_df[train_df['label'] == 2].shape[0])

print('\n=== Label Dağılımı (Test) ===')
print('0 (Negative):', test_df[test_df['label'] == 0].shape[0])
print('1 (Neutral):', test_df[test_df['label'] == 1].shape[0])
print('2 (Positive):', test_df[test_df['label'] == 2].shape[0])

print('\n=== Label Dağılımı (Validation) ===')
print('0 (Negative):', validation_df[validation_df['label'] == 0].shape[0])
print('1 (Neutral):', validation_df[validation_df['label'] == 1].shape[0])
print('2 (Positive):', validation_df[validation_df['label'] == 2].shape[0])

print('\n=== Sütun İsimleri ===')
print(train_df.columns.tolist())

print('\n=== Tweet Uzunluk İstatistikleri ===')
print(f'Ortalama karakter sayısı: {train_df["text"].str.len().mean():.1f}')
print(f'En kısa tweet: {train_df["text"].str.len().min()} karakter')
print(f'En uzun tweet: {train_df["text"].str.len().max()} karakter')

print('\n=== Örnek Tweetler ===')
print('\nNegatif örnek:')
print(train_df[train_df['label'] == 0]['text'].iloc[0])
print('\nNötr örnek:')
print(train_df[train_df['label'] == 1]['text'].iloc[0])
print('\nPozitif örnek:')
print(train_df[train_df['label'] == 2]['text'].iloc[0])

# Toplam dağılım
all_df = pd.concat([train_df, test_df, validation_df], ignore_index=True)
print('\n=== Genel Label Dağılımı (Tüm Veri Seti) ===')
label_counts = all_df['label'].value_counts().sort_index()
for label, count in label_counts.items():
    label_name = ['Negative', 'Neutral', 'Positive'][label]
    percentage = (count / len(all_df)) * 100
    print(f'{label} ({label_name}): {count} tweet (%{percentage:.1f})')