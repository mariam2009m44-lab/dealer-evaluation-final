# Dealer Evaluation & Reviews

Full-stack course project for dealership listings and customer reviews.

## Stack
- Django: website, registration/login, review submission, admin
- Express: dealership/review REST API
- React + Vite: frontend
- SQLite: Django authentication and local development

## Run locally
### Django website
```bash
cd django-server
python -m venv .venv
# Windows: .venv\\Scripts\\activate | macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
Visit http://127.0.0.1:8000/

### Express API
```bash
cd dealer-api
npm install
npm start
```
API listens at http://localhost:3001

### React frontend
```bash
cd frontend
npm install
npm run dev
```
Vite runs at http://localhost:5173

## API endpoints
- GET /fetchDealers
- GET /fetchDealers/:state (e.g. /fetchDealers/Kansas)
- GET /fetchDealer/:id
- GET /fetchReviews/dealer/:id
- GET /carmakes
- POST /reviews
- POST /analyze

## Notes
Sample dealer and review data is included for demonstration. Before submission, run the project locally, verify all required routes and authentication, capture your own screenshots, and use a real deployment URL only after deploying.


## Required submission pages
- About page: [server/frontend/static/About.html](server/frontend/static/About.html)
- About page stylesheet: [server/frontend/static/styles.css](server/frontend/static/styles.css)
