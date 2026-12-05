import sqlite3
import os

# -------------------------------
# DATABASE CONFIGURATION
# -------------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "shopguard.db")


# -------------------------------
# DATABASE CONNECTION
# -------------------------------

def get_connection():

    conn = sqlite3.connect(DATABASE, timeout=10)

    return conn


# -------------------------------
# INITIALIZE DATABASE
# -------------------------------

def initialize_database():

    conn = get_connection()

    try:

        cursor = conn.cursor()

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS analysis_history (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                product_name TEXT NOT NULL,

                claimed_discount REAL,

                risk_score INTEGER,

                status TEXT,

                review_risk_score INTEGER,

                original_price REAL,

                selling_price REAL,

                average_price REAL
            )
        """)

        # Check existing database columns
        cursor.execute("PRAGMA table_info(analysis_history)")

        columns = [
            row[1] for row in cursor.fetchall()
        ]

        # Add missing columns without deleting existing records
        new_columns = {
            "original_price": "REAL",
            "selling_price": "REAL",
            "average_price": "REAL"
        }

        for column, data_type in new_columns.items():

            if column not in columns:

                cursor.execute(
                    f"ALTER TABLE analysis_history ADD COLUMN {column} {data_type}"
                )

        # Index for faster history retrieval
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_analysis_history_id
            ON analysis_history(id)
        """)

        conn.commit()

    finally:

        conn.close()


# -------------------------------
# SAVE PRODUCT ANALYSIS
# -------------------------------

def save_analysis(product):

    conn = get_connection()

    try:

        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO analysis_history (

                product_name,
                claimed_discount,
                risk_score,
                status,
                review_risk_score,
                original_price,
                selling_price,
                average_price

            )

            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (

            product["product"],
            product["discount"],
            product["risk_score"],
            product["status"],
            product["review_risk_score"],
            product.get("original_price"),
            product.get("selling_price"),
            product.get("average_price")

        ))

        conn.commit()

        return cursor.lastrowid

    finally:

        conn.close()


# -------------------------------
# GET ANALYSIS HISTORY
# -------------------------------

def get_history():

    conn = get_connection()

    try:

        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                id,
                product_name,
                claimed_discount,
                risk_score,
                status,
                review_risk_score,
                original_price,
                selling_price,
                average_price

            FROM analysis_history

            ORDER BY id DESC
        """)

        return cursor.fetchall()

    finally:

        conn.close()


# -------------------------------
# CLEAR ANALYSIS HISTORY
# -------------------------------

def clear_history():

    conn = get_connection()

    try:

        cursor = conn.cursor()

        cursor.execute("""
            DELETE FROM analysis_history
        """)

        conn.commit()

        return True

    finally:

        conn.close()


# -------------------------------
# GET TOTAL ANALYZED PRODUCTS
# -------------------------------

def get_total_products():

    conn = get_connection()

    try:

        cursor = conn.cursor()

        cursor.execute("""
            SELECT COUNT(*)
            FROM analysis_history
        """)

        return cursor.fetchone()[0]

    finally:

        conn.close()


# -------------------------------
# GET AVERAGE RISK SCORE
# -------------------------------

def get_average_risk():

    conn = get_connection()

    try:

        cursor = conn.cursor()

        cursor.execute("""
            SELECT AVG(risk_score)
            FROM analysis_history
        """)

        result = cursor.fetchone()[0]

        return round(result, 2) if result is not None else 0

    finally:

        conn.close()