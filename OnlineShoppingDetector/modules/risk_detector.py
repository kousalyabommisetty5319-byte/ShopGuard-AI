import math


# -------------------------------
# OVERALL PRODUCT RISK DETECTION
# -------------------------------

def calculate_risk(
    price_inflation,
    selling_price,
    average_price,
    rating,
    reviews,
    review_risk_score
):

    # Validate numerical inputs
    values = [
        price_inflation,
        selling_price,
        average_price,
        rating,
        reviews,
        review_risk_score
    ]

    if not all(
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value)
        for value in values
    ):
        raise ValueError("Invalid risk calculation inputs.")

    if selling_price <= 0 or average_price <= 0:
        raise ValueError("Prices must be greater than zero.")

    if not 0 <= rating <= 5:
        raise ValueError("Rating must be between 0 and 5.")

    if reviews < 0 or not float(reviews).is_integer():
        raise ValueError("Review count must be a non-negative whole number.")

    if not 0 <= review_risk_score <= 100:
        raise ValueError("Review risk score must be between 0 and 100.")

    risk_score = 0
    warnings = []

    # 1. Detect inflated original price
    if price_inflation > 20:

        risk_score += 35

        warnings.append(
            "Original price is significantly higher than the 30-day average."
        )

    # 2. Check selling price
    if selling_price >= average_price:

        risk_score += 25

        warnings.append(
            "Selling price is not lower than the 30-day average."
        )

    # 3. Check unusually high ratings with few reviews
    if rating >= 4.8 and reviews < 10:

        risk_score += 30

        warnings.append(
            "Very high product rating with a small number of reviews."
        )

    # 4. Check products with very few reviews
    if reviews < 5:

        risk_score += 20

        warnings.append(
            "Product has very few customer reviews."
        )

    # 5. Include customer review risk
    if review_risk_score >= 50:

        risk_score += 20

        warnings.append(
            "Customer reviews contain multiple suspicious patterns."
        )

    elif review_risk_score >= 20:

        risk_score += 10

        warnings.append(
            "Customer reviews contain some suspicious patterns."
        )

    # Limit risk score
    risk_score = min(risk_score, 100)

    # 6. Classify overall risk
    if risk_score >= 50:

        status = "High Risk"

    elif risk_score >= 25:

        status = "Medium Risk"

    else:

        status = "Low Risk"

    return {
        "risk_score": risk_score,
        "status": status,
        "warnings": warnings
    }