/**
 * Sentiment Analysis Engine
 * Uses an expanded AFINN-165 style lexicon with support for negations and intensifiers.
 */

const SENTIMENT_DICT = {
  // Positive words (+1 to +5)
  "love": 4, "loved": 4, "loves": 4, "loving": 4, "lovely": 3, "excellent": 5, "amazing": 5, "wonderful": 4,
  "great": 3, "awesome": 4, "perfect": 5, "perfectly": 5, "fantastic": 4, "beautiful": 3, "happy": 3,
  "satisfied": 4, "satisfactory": 3, "satisfy": 3, "recommend": 3, "best": 4, "superb": 5, "brilliant": 4,
  "outstanding": 5, "impressed": 4, "pleased": 3, "nice": 2, "fine": 2, "cool": 2, "helpful": 2,
  "easy": 3, "sturdy": 3, "fast": 3, "durable": 4, "efficient": 3, "well": 2, "worth": 2,
  "smooth": 3, "premium": 4, "super": 3, "highly": 2, "favorite": 4, "must-buy": 4, "reliable": 4,
  "quality": 2, "clean": 2, "comfortable": 3, "comfort": 3, "glad": 3, "safe": 2, "secured": 2,
  "good": 2, "like": 2, "liked": 2, "likes": 2, "enjoy": 3, "enjoyed": 3, "winner": 4, "gem": 4,
  "ideal": 4, "neat": 2, "smart": 2, "incredible": 4, "incredibly": 3, "exceptional": 4, "genius": 4,
  "handy": 2, "sleek": 3, "polished": 3, "stellar": 4, "breeze": 3, "value": 2, "saver": 3, "fun": 3,

  // Negative words (-1 to -5)
  "bad": -2, "terrible": -4, "worst": -5, "hate": -3, "hated": -3, "hates": -3, "dislike": -2,
  "disliked": -2, "broken": -3, "useless": -4, "waste": -4, "cheap": -2, "poor": -2, "poorly": -3,
  "difficult": -2, "slow": -2, "awful": -4, "horrible": -4, "damaged": -3, "fail": -2, "failed": -3,
  "failure": -3, "defect": -3, "defective": -4, "disappointed": -3, "disappointing": -3, "disappointment": -3,
  "return": -1, "returned": -2, "returning": -2, "refund": -2, "refunded": -2, "annoyed": -2,
  "annoying": -3, "frustrated": -3, "frustrating": -3, "faulty": -3, "flaw": -2, "flawed": -3,
  "junk": -4, "garbage": -4, "trash": -4, "worthless": -4, "noisy": -2, "uncomfortable": -3,
  "ugly": -3, "painful": -3, "expensive": -2, "overpriced": -3, "clunky": -3, "unreliable": -4,
  "wrong": -2, "broke": -3, "crash": -3, "crashing": -3, "crap": -4, "sucks": -3, "nightmare": -5,
  "pain": -2, "irritating": -3, "uselessness": -4, "regret": -3, "regretted": -3, "badly": -3,
  "broken": -3, "dead": -4, "died": -4, "problem": -1, "problems": -2, "issue": -1, "issues": -2,
  "scam": -5, "fake": -4, "misleading": -3, "hard": -1, "difficult": -2, "wasted": -3, "loud": -1,
  "weak": -2, "disaster": -4, "heavy": -1, "scratch": -2, "scratched": -2, "loose": -2, "break": -2
};

// Words that negate the meaning of the subsequent sentiment word
const NEGATIONS = new Set([
  "not", "no", "never", "don't", "dont", "wasn't", "wasnt", "isn't", "isnt", "aren't", "arent",
  "wouldn't", "wouldnt", "couldn't", "couldnt", "won't", "wont", "can't", "cant", "cannot",
  "neither", "nor", "hardly", "barely", "scarcely", "lack", "lacked", "lacking", "without"
]);

// Words that amplify/intensify the subsequent sentiment word
const INTENSIFIERS = {
  "very": 1.5,
  "extremely": 2.0,
  "incredibly": 1.8,
  "highly": 1.5,
  "absolutely": 2.0,
  "so": 1.3,
  "really": 1.4,
  "super": 1.5,
  "much": 1.2,
  "completely": 1.8,
  "totally": 1.8,
  "especially": 1.5
};

/**
 * Performs sentiment analysis on the given text.
 * @param {string} text The review text to analyze
 * @returns {object} Analysis results
 */
function analyzeSentiment(text) {
  if (!text || typeof text !== "string") {
    return {
      score: 0,
      comparative: 0,
      sentiment: "neutral",
      positiveWords: [],
      negativeWords: [],
      scorePercentage: 50
    };
  }

  // Preprocessing: strip punctuation, lowercase, split by spaces
  const cleanText = text.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, " ");
  const tokens = cleanText.split(/\s+/).filter(token => token.length > 0);

  let totalScore = 0;
  const positiveWordsFound = [];
  const negativeWordsFound = [];

  for (let i = 0; i < tokens.length; i++) {
    const word = tokens[i];
    
    // Check if word is in our sentiment dictionary
    if (SENTIMENT_DICT.hasOwnProperty(word)) {
      let score = SENTIMENT_DICT[word];
      let multiplier = 1;
      let negated = false;

      // Look back for negations (up to 3 words back)
      for (let j = 1; j <= 3; j++) {
        if (i - j >= 0) {
          const prevWord = tokens[i - j];
          if (NEGATIONS.has(prevWord)) {
            negated = true;
            break; // Negation found, stop looking further back
          }
        }
      }

      // Look back for intensifiers (immediately preceding the word, or 1 word apart)
      for (let j = 1; j <= 2; j++) {
        if (i - j >= 0) {
          const prevWord = tokens[i - j];
          if (INTENSIFIERS.hasOwnProperty(prevWord)) {
            multiplier = INTENSIFIERS[prevWord];
            break; // Intensifier found
          }
        }
      }

      // Apply modifications
      let finalScore = score * multiplier;
      if (negated) {
        finalScore = -finalScore; // Invert score
      }

      totalScore += finalScore;

      const record = {
        word: word,
        originalScore: score,
        finalScore: finalScore,
        negated: negated,
        intensified: multiplier > 1
      };

      if (finalScore > 0) {
        positiveWordsFound.push(record);
      } else if (finalScore < 0) {
        negativeWordsFound.push(record);
      }
    }
  }

  // Determine standard score range limits to normalize
  const comparative = tokens.length > 0 ? (totalScore / tokens.length) : 0;
  
  // Classify overall sentiment category
  let sentiment = "neutral";
  if (totalScore > 0.5) {
    sentiment = "positive";
  } else if (totalScore < -0.5) {
    sentiment = "negative";
  }

  // Normalize sentiment score into a percentage from 0 to 100
  // Score mapping: -10 or less becomes 0%, +10 or more becomes 100%, 0 is 50%
  let scorePercentage = 50;
  if (totalScore !== 0) {
    // Clamped linear mapping from [-6, +6] to [0, 100]
    const clampedScore = Math.max(-6, Math.min(6, totalScore));
    scorePercentage = Math.round(((clampedScore + 6) / 12) * 100);
  }

  return {
    score: Number(totalScore.toFixed(2)),
    comparative: Number(comparative.toFixed(3)),
    sentiment: sentiment,
    positiveWords: positiveWordsFound,
    negativeWords: negativeWordsFound,
    scorePercentage: scorePercentage,
    wordCount: tokens.length
  };
}

// Export for Node.js unit tests or attach to window for browser
if (typeof module !== "undefined" && module.exports) {
  module.exports = { analyzeSentiment };
} else {
  window.analyzeSentiment = analyzeSentiment;
}
