def analyze_price(original_price, selling_price, average_price):
    
    warnings = []

    # Validate prices
    if original_price <= 0 or selling_price <= 0 or average_price <= 0:
        raise ValueError("All prices must be greater than zero.")

    # Calculate discounts and inflation
    claimed_discount = (
        (original_price - selling_price) / original_price
    ) * 100

    actual_discount = (
        (average_price - selling_price) / average_price
    ) * 100

    inflation = (
        (original_price - average_price) / average_price
    ) * 100

    # Detect misleading discounts
    if inflation > 20:
        warnings.append(
            "Original price is significantly higher than the 30-day average."
        )

    # Check selling price
    if selling_price >= average_price:
        warnings.append(
            "Selling price is not below the 30-day average."
        )

    # Check claimed discount
    if claimed_discount > 50 and actual_discount < 20:
        warnings.append(
            "Claimed discount is high, but actual savings are relatively low."
        )

    # Check negative actual discount
    if actual_discount < 0:
        warnings.append(
            "Selling price is higher than the 30-day average."
        )

    return {
        "claimed_discount": round(claimed_discount, 2),
        "actual_discount": round(actual_discount, 2),
        "price_inflation": round(inflation, 2),
        "warnings": warnings
    }