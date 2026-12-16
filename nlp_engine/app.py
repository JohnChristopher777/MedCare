from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
import os
import json
import traceback

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": os.getenv("NLP_ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:4173").split(",")}})
app.config["MAX_CONTENT_LENGTH"] = 32 * 1024

# Global variables for model and vectorizer
model = None
vectorizer = None
metrics = {}

def train_nlp_model():
    global model, vectorizer, metrics
    
    csv_path = os.path.join(os.path.dirname(__file__), 'healthcare_records.csv')
    
    try:
        if not os.path.exists(csv_path):
            print(f"Error: Dataset not found at {csv_path}")
            return False
            
        print("Loading dataset...")
        data = pd.read_csv(csv_path)
        data = data.dropna(subset=["Record_Text", "Department"])
        
        X = data["Record_Text"]
        y = data["Department"]
        
        # Split dataset
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # TF-IDF Feature Extraction
        vectorizer = TfidfVectorizer(
            lowercase=True,
            stop_words="english",
            ngram_range=(1, 2),
            max_features=5000
        )
        
        X_train_tfidf = vectorizer.fit_transform(X_train)
        X_test_tfidf = vectorizer.transform(X_test)
        
        # Train model
        print("Training model...")
        model = LogisticRegression(max_iter=1000)
        model.fit(X_train_tfidf, y_train)
        
        # Calculate metrics
        y_pred = model.predict(X_test_tfidf)
        
        accuracy = accuracy_score(y_test, y_pred)
        precision = precision_score(y_test, y_pred, average="weighted", zero_division=0)
        recall = recall_score(y_test, y_pred, average="weighted", zero_division=0)
        f1 = f1_score(y_test, y_pred, average="weighted", zero_division=0)
        
        report = classification_report(y_test, y_pred, output_dict=True, zero_division=0)
        
        metrics = {
            "total_records": len(data),
            "training_records": len(X_train),
            "testing_records": len(X_test),
            "accuracy": round(accuracy * 100, 2),
            "precision": round(precision * 100, 2),
            "recall": round(recall * 100, 2),
            "f1_score": round(f1 * 100, 2),
            "report": report
        }
        
        print(f"Model trained successfully! Accuracy: {metrics['accuracy']}%")
        return True
    except Exception as e:
        print(f"Error training model: {e}")
        traceback.print_exc()
        return False

# Initialize the model on startup
train_nlp_model()

@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    if not metrics:
        success = train_nlp_model()
        if not success:
            return jsonify({"error": "Failed to train model or load dataset"}), 500
            
    return jsonify(metrics)

@app.route('/api/analyze', methods=['POST'])
def analyze_record():
    if not model or not vectorizer:
        return jsonify({"error": "Model is not initialized"}), 500
        
    data = request.json
    if not data or 'text' not in data:
        return jsonify({"error": "No text provided"}), 400
        
    text = data['text']
    if not isinstance(text, str) or len(text.strip()) < 3:
        return jsonify({"error": "Text must be a non-empty string"}), 400
    if len(text) > 12000:
        return jsonify({"error": "Text exceeds the 12,000 character limit"}), 413
    
    try:
        # Predict department
        record_tfidf = vectorizer.transform([text])
        prediction = model.predict(record_tfidf)[0]
        confidence = float(model.predict_proba(record_tfidf).max())
        
        # Extract keywords using TF-IDF feature names
        feature_names = vectorizer.get_feature_names_out()
        tfidf_scores = zip(feature_names, record_tfidf.toarray()[0])
        sorted_scores = sorted(tfidf_scores, key=lambda x: x[1], reverse=True)
        keywords = [word for word, score in sorted_scores if score > 0][:5]
        
        return jsonify({
            "predicted_department": prediction,
            "extracted_terms": keywords,
            "confidence": round(confidence, 4),
            "disclaimer": "Routing support only; this is not a diagnosis."
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ready" if model is not None else "unavailable"}), 200 if model is not None else 503

if __name__ == '__main__':
    print("Starting NLP Backend on port 5000...")
    app.run(host='127.0.0.1', port=int(os.getenv('PORT', '5000')), debug=os.getenv('FLASK_DEBUG') == '1')
