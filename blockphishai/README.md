# BlockPhishAI: Real-Time AI/ML-Based Phishing Detection

BlockPhishAI is a production-ready, triple-layered AI detection system that identifies and prevents phishing attacks across URLs, Emails, and SMS in real time.

## 🏗️ Architecture

```text
[ Browser Extension ] --(webNavigation)--> [ FastAPI Backend ]
                                                |
          +-------------------------------------+-----------------------------------+
          |                                     |                                   |
[ URL Classifier ]              [ NLP Classifier ]                    [ GNN Analyzer ]
(XGBoost + Features)          (RoBERTa Transformers)                (GraphSAGE DGL)
          |                                     |                                   |
          +-------------------------------------+-----------------------------------+
                                                |
                                     [ Ensemble Risk Engine ]
                                                |
                         [ PostgreSQL ] <--- [ Verdict ] ---> [ Redis Cache ]
                                                |
                                     [ Prometheus / Grafana ]
```

## 🚀 Quick Start (Docker)

1. Clone the repository:
   ```bash
   git clone https://github.com/your-repo/blockphishai.git
   cd blockphishai
   ```

2. Configure environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your API keys
   ```

3. Start services:
   ```bash
   docker-compose up --build
   ```

4. Access the Dashboard at `http://localhost:3000`
5. Access the API at `http://localhost:8000/docs`

## 🧠 ML Models

- **URL Engine**: 50+ feature extraction + XGBoost.
- **NLP Engine**: Fine-tuned RoBERTa for semantic social engineering detection.
- **Graph Engine**: GraphSAGE for identifying malicious domain clusters and infrastructure sharing.
- **Visual Engine**: ResNet-50 logo detection to identify brand impersonation.

## 📦 Project Structure

- `backend/`: FastAPI application, ML models, and services.
- `frontend/`: React dashboard and scanner UI.
- `browser-extension/`: Chromium-compatible real-time protection extension.
- `ml_training/`: Scripts for model retraining and evaluation.

## 🛠️ Security & Privacy

- GDPR compliant: All user data is hashed (SHA-256) before storage.
- Request rate-limiting implemented via `slowapi`.
- JWT-based authentication for sensitive endpoints.

## 📊 Monitoring

- **Prometheus**: Metrics collection on scan success rates and latency.
- **Grafana**: Visual dashboards for security operations teams.
