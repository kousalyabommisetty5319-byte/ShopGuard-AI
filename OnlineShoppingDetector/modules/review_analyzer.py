import re

# -------------------------------
# SUSPICIOUS PROMOTIONAL PHRASES
# -------------------------------

SUSPICIOUS_PHRASES = [
    "best product ever",
    "must buy",
    "100% perfect",
    "amazing product",
    "buy now",
    "life changing",
    "excellent excellent",
    "guaranteed best",
    "unbelievable product",
    "don't miss this",
    "highly recommended",
    "best in the world"
]


# -------------------------------
# CUSTOMER REVIEW ANALYSIS
# -------------------------------

def analyze_review(review):

    warnings = []
    risk_score = 0

    # Validate review
    if not isinstance(review, str):
        raise ValueError("Review must be text.")

    original_review = review.strip()

    # Empty review check
    if not original_review:
        return 0, "No Review Provided", warnings

    # Convert to lowercase for phrase detection
    review_lower = original_review.lower()

    # -------------------------------
    # 1. CHECK SUSPICIOUS PHRASES
    # -------------------------------

    for phrase in SUSPICIOUS_PHRASES:

        if phrase in review_lower:

            risk_score += 20

            warnings.append(
                f"Suspicious promotional phrase detected: {phrase}"
            )

    # -------------------------------
    # 2. CHECK EXCESSIVE EXCLAMATION MARKS
    # -------------------------------

    if original_review.count("!") >= 4:

        risk_score += 15

        warnings.append(
            "Review contains excessive exclamation marks."
        )

    # -------------------------------
    # 3. CHECK REPEATED WORDS
    # -------------------------------

    words = re.findall(r"\b\w+\b", review_lower)

    if len(words) >= 3 and len(set(words)) <= 2:

        risk_score += 25

        warnings.append(
            "Review contains excessive word repetition."
        )

    # -------------------------------
    # 4. CHECK UNUSUALLY SHORT REVIEWS
    # -------------------------------

    if 1 <= len(words) <= 3:

        risk_score += 10

        warnings.append(
            "Review is unusually short."
        )

    # -------------------------------
    # 5. CHECK EXCESSIVE CAPITALIZATION
    # -------------------------------

    capitalized_words = re.findall(
        r"\b[A-Z]{4,}\b",
        original_review
    )

    if len(capitalized_words) >= 5:

        risk_score += 10

        warnings.append(
            "Review contains excessive capitalized words."
        )

    # -------------------------------
    # 6. LIMIT RISK SCORE
    # -------------------------------

    risk_score = min(risk_score, 100)

    # -------------------------------
    # 7. CLASSIFY REVIEW RISK
    # -------------------------------

    if risk_score >= 50:

        status = "Highly Suspicious"

    elif risk_score >= 20:

        status = "Possibly Suspicious"

    else:

        status = "Normal Review"

    return risk_score, status, warnings