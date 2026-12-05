from flask import Flask, render_template, request, jsonify
from math import isfinite

from database import (
    initialize_database,
    save_analysis,
    get_history,
    clear_history
)

from modules.price_analyzer import analyze_price
from modules.review_analyzer import analyze_review
from modules.risk_detector import calculate_risk


app = Flask(__name__)

# Initialize SQLite database
initialize_database()


# -------------------------------
# HOME PAGE
# -------------------------------

@app.route("/")
def home():
    return render_template("index.html")


# -------------------------------
# PRODUCT ANALYSIS
# -------------------------------

@app.route("/analyze", methods=["POST"])
def analyze_product():

    try:

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "error": "Invalid request data."
            }), 400

        # Get product information
        product_name = data.get("product_name", "")

        if not isinstance(product_name, str):
            return jsonify({
                "error": "Product name must be text."
            }), 400

        product_name = product_name.strip()

        if not product_name:
            return jsonify({
                "error": "Product name is required."
            }), 400

        # Validate review text
        review = data.get("review_text", "")

        if not isinstance(review, str):
            return jsonify({
                "error": "Customer review must be text."
            }), 400

        review = review.strip()

        # Convert numerical inputs
        original = float(data.get("original_price", 0))
        selling = float(data.get("selling_price", 0))
        average = float(data.get("average_price", 0))
        rating = float(data.get("rating", 0))
        reviews_value = float(data.get("reviews", 0))

        # Check for valid numerical values
        if not all(isfinite(value) for value in [
            original,
            selling,
            average,
            rating,
            reviews_value
        ]):
            return jsonify({
                "error": "Please enter valid numerical values."
            }), 400

        # Price validation
        if original <= 0 or selling <= 0 or average <= 0:
            return jsonify({
                "error": "All prices must be greater than zero."
            }), 400

        # Rating validation
        if not 0 <= rating <= 5:
            return jsonify({
                "error": "Rating must be between 0 and 5."
            }), 400

        # Review count validation
        if reviews_value < 0 or not reviews_value.is_integer():
            return jsonify({
                "error": "Number of reviews must be a non-negative whole number."
            }), 400

        reviews = int(reviews_value)

        # -------------------------------
        # 1. PRICE ANALYSIS
        # -------------------------------

        price_result = analyze_price(
            original,
            selling,
            average
        )

        claimed_discount = price_result["claimed_discount"]
        actual_discount = price_result["actual_discount"]
        price_inflation = price_result["price_inflation"]

        warnings = list(price_result["warnings"])

        # -------------------------------
        # 2. CUSTOMER REVIEW ANALYSIS
        # -------------------------------

        review_score, review_status, review_warnings = analyze_review(
            review
        )

        # -------------------------------
        # 3. OVERALL RISK CALCULATION
        # -------------------------------

        risk_result = calculate_risk(
            price_inflation,
            selling,
            average,
            rating,
            reviews,
            review_score
        )

        risk_score = risk_result["risk_score"]
        status = risk_result["status"]

        # Combine warnings without duplicates
        all_warnings = list(dict.fromkeys(
            warnings + risk_result["warnings"]
        ))

        # -------------------------------
        # FINAL ANALYSIS RESULT
        # -------------------------------

        result = {

            "product": product_name,

            "original_price": original,
            "selling_price": selling,
            "average_price": average,

            "discount": claimed_discount,
            "actual_discount": actual_discount,
            "price_inflation": price_inflation,

            "risk_score": risk_score,
            "status": status,
            "warnings": all_warnings,

            "review_risk_score": review_score,
            "review_status": review_status,
            "review_warnings": review_warnings
        }

        # Save result in SQLite database
        save_analysis(result)

        return jsonify(result)

    except (ValueError, TypeError, OverflowError):
        return jsonify({
            "error": "Please enter valid numerical values."
        }), 400

    except Exception:
        app.logger.exception("Product analysis failed")

        return jsonify({
            "error": "Something went wrong while analyzing the product."
        }), 500


# -------------------------------
# GET ANALYSIS HISTORY
# -------------------------------

@app.route("/history", methods=["GET"])
def history():

    records = get_history()

    return jsonify([

        {
            "id": row[0],
            "product": row[1],
            "discount": row[2],
            "risk_score": row[3],
            "status": row[4],
            "review_risk_score": row[5],

            "original_price": row[6],
            "selling_price": row[7],
            "average_price": row[8]
        }

        for row in records
    ])


# -------------------------------
# CLEAR ANALYSIS HISTORY
# -------------------------------

@app.route("/clear-history", methods=["DELETE"])
def delete_history():

    clear_history()

    return jsonify({
        "message": "History cleared successfully."
    })


# -------------------------------
# RUN APPLICATION
# -------------------------------

if __name__ == "__main__":

    app.run(debug=True)