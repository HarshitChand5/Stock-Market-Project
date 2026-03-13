"""
StockSense AI - ML Prediction Microservice
FastAPI service for LSTM-based stock price prediction
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
from datetime import datetime, timedelta
from typing import List, Optional
import json

app = FastAPI(
    title="StockSense AI - ML Prediction Service",
    description="LSTM neural network stock price prediction API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictionRequest(BaseModel):
    symbol: str
    days: int = 7


class PredictionPoint(BaseModel):
    date: str
    predicted: float
    lower: float
    upper: float


class PredictionResponse(BaseModel):
    symbol: str
    currentPrice: float
    predictions: List[PredictionPoint]
    confidence: float
    model: str


class SentimentRequest(BaseModel):
    text: str


class SentimentResponse(BaseModel):
    sentiment: str
    score: float
    label: str


# In production, this would load a trained LSTM model
# from tensorflow.keras.models import load_model
# model = load_model("models/lstm_stock_model.h5")


def generate_prediction(current_price: float, days: int = 7) -> List[dict]:
    """Generate mock LSTM predictions (replace with real model in production)"""
    predictions = []
    price = current_price
    today = datetime.now()
    
    for i in range(1, days + 1):
        date = today + timedelta(days=i)
        # Simulate LSTM prediction with slight upward bias
        change = np.random.normal(0.2, 1.5)
        price += change
        confidence_band = 1.5 + (i * 0.5)  # Wider band for further predictions
        
        predictions.append({
            "date": date.strftime("%Y-%m-%d"),
            "predicted": round(float(price), 2),
            "lower": round(float(price - confidence_band), 2),
            "upper": round(float(price + confidence_band), 2),
        })
    
    return predictions


# Mock current prices (in production, fetch from API)
MOCK_PRICES = {
    "AAPL": 178.72,
    "MSFT": 378.91,
    "GOOGL": 141.80,
    "AMZN": 178.25,
    "NVDA": 875.28,
    "META": 505.75,
    "TSLA": 238.45,
    "JPM": 195.12,
    "V": 279.55,
    "WMT": 165.32,
}


@app.get("/")
async def root():
    return {
        "name": "StockSense AI ML Service",
        "version": "1.0.0",
        "status": "running",
        "endpoints": ["/predict-stock", "/sentiment", "/health"],
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}


@app.post("/predict-stock", response_model=PredictionResponse)
async def predict_stock(request: PredictionRequest):
    """
    Predict stock prices for the next N days using LSTM model.
    
    In production, this would:
    1. Fetch historical data via yfinance
    2. Preprocess data (normalize, create sequences)
    3. Run through trained LSTM model
    4. Return predictions with confidence intervals
    """
    symbol = request.symbol.upper()
    days = min(request.days, 30)  # Cap at 30 days
    
    current_price = MOCK_PRICES.get(symbol, 150.0)
    predictions = generate_prediction(current_price, days)
    
    return PredictionResponse(
        symbol=symbol,
        currentPrice=current_price,
        predictions=[PredictionPoint(**p) for p in predictions],
        confidence=0.94,
        model="LSTM",
    )


@app.post("/sentiment", response_model=SentimentResponse)
async def analyze_sentiment(request: SentimentRequest):
    """
    Analyze sentiment of financial text using NLP.
    
    In production, this would use a fine-tuned BERT or FinBERT model.
    """
    # Simple keyword-based sentiment (replace with real NLP model)
    positive_words = ["growth", "profit", "surge", "rally", "upgrade", "beat", "strong", "bullish"]
    negative_words = ["decline", "loss", "crash", "downgrade", "miss", "weak", "bearish", "fall"]
    
    text_lower = request.text.lower()
    pos_count = sum(1 for w in positive_words if w in text_lower)
    neg_count = sum(1 for w in negative_words if w in text_lower)
    total = pos_count + neg_count or 1
    
    score = (pos_count - neg_count) / total
    
    if score > 0.2:
        sentiment, label = "positive", "Bullish"
    elif score < -0.2:
        sentiment, label = "negative", "Bearish"
    else:
        sentiment, label = "neutral", "Neutral"
    
    return SentimentResponse(sentiment=sentiment, score=round(score, 3), label=label)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
