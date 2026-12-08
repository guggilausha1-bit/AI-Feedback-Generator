
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import sys
import json

analyzer = SentimentIntensityAnalyzer()

def analyze_sentiment(comment):
    scores = analyzer.polarity_scores(comment)
    compound = scores["compound"]

    if compound >= 0.30:
        return "POSITIVE"
    elif compound <= -0.30:
        return "NEGATIVE"
    else:
        return "NEUTRAL"

if __name__ == "__main__":
    comment = sys.argv[1]
    scores = analyzer.polarity_scores(comment)

    print(json.dumps({
        "sentiment": analyze_sentiment(comment),
        "scores": scores
    }))
