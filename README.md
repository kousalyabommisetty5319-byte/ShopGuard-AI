# 🛡️ ShopGuard AI
### Intelligent Online Shopping Manipulation Detector

## 1. Project Description

ShopGuard AI is an intelligent web-based application designed to identify suspicious online shopping practices, misleading discounts, and potentially manipulated product prices.

The application analyzes product pricing information and calculates risk scores to help users make safer online shopping decisions.

## 2. Problem Statement

Online shopping platforms sometimes display misleading discounts, inflated original prices, and suspicious pricing strategies. Customers may find it difficult to identify these practices.

ShopGuard AI aims to detect such suspicious shopping patterns through automated risk analysis and interactive visualizations.

## 3. Objectives

- Detect suspicious product pricing.
- Identify potentially misleading discounts.
- Calculate product manipulation risk scores.
- Display price inflation warnings.
- Provide an interactive dashboard.
- Help consumers make informed shopping decisions.

## 4. Project Features

- Product price analysis.
- Suspicious discount detection.
- Risk score calculation.
- Low, Medium, and High risk classification.
- Price inflation warnings.
- Interactive dashboard.
- Data visualization using Chart.js.
- Product information management.

## 5. Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python Flask |
| Database | SQLite (existing implementation) |
| Visualization | Chart.js |
| Version Control | Git and GitHub |

## 6. Frontend Architecture

The frontend provides an interactive dashboard for displaying product information, risk scores, pricing analysis, and visual reports.

Technologies:
- HTML
- CSS
- JavaScript
- Chart.js

## 7. Backend Architecture

The backend is developed using Python Flask.

Responsibilities:
- Handle application requests.
- Process product information.
- Calculate manipulation risk scores.
- Apply pricing analysis rules.
- Communicate with the database.
- Return results to the frontend.

## 8. Database Integration

The initial implementation uses SQLite for storing application data.

**Supabase PostgreSQL integration is a mandatory planned enhancement and must be implemented before final Capstone submission.**

## 9. Risk Classification

| Risk Score | Classification |
|---|---|
| Below 25 | Low Risk |
| 25–49 | Medium Risk |
| 50 and above | High Risk |

Price inflation warnings are generated when the detected inflation exceeds 20%.

## 10. Authentication and Authorization

User registration, login, session management, and authentication are planned for implementation using the required online database and authentication architecture.

## 11. API Documentation

The Flask backend handles application requests and processes product analysis.

Detailed API endpoint documentation and successful API testing evidence will be added after implementation and verification.

## 12. Project Folder Structure

```text
ShopGuard-AI/
│
└── OnlineShoppingDetector/
    ├── app.py
    ├── templates/
    ├── static/
    ├── requirements.txt
    └── other project files
```

The folder structure above is illustrative. Update it to match the actual repository files.

## 13. Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/kousalyabommisetty5319-byte/ShopGuard-AI.git
```

2. Open the project folder:

```bash
cd ShopGuard-AI/OnlineShoppingDetector
```

3. Create a virtual environment:

```bash
python -m venv venv
```

4. Activate the environment on Windows:

```bash
venv\Scripts\activate
```

5. Install dependencies:

```bash
pip install -r requirements.txt
```

6. Run the Flask application:

```bash
python app.py
```

7. Open the local application in your browser using the address displayed in the terminal.

## 14. Environment Variables

Sensitive credentials must be stored in a `.env` file.

Never upload API keys, passwords, or secret credentials to GitHub.

## 15. Application Screenshots

Screenshots of the application dashboard, product analysis, risk classification, and other implemented features will be added here.

## 16. Deployment

The application is currently developed as a Flask-based web application.

Deployment information will be updated after hosting.

## 17. Future Enhancements

- Supabase PostgreSQL integration.
- Secure user registration and login.
- User authentication and session management.
- Improved product price analysis.
- Additional manipulation detection techniques.
- Deployment to a cloud hosting platform.

## 18. References and Documentation

- Python: https://www.python.org/
- Flask: https://flask.palletsprojects.com/
- Chart.js: https://www.chartjs.org/
- GitHub: https://github.com/
- Supabase: https://supabase.com/docs

---

**Developed by:** Kousalya Bommisetty

**Project:** ShopGuard AI

**Category:** AI Integration-Based Project