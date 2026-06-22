.PHONY: dev test backend frontend seed down

dev:
	docker compose up --build

test:
	cd backend && npm test
	cd frontend && npm run build

backend:
	cd backend && npm run dev

frontend:
	cd frontend && npm run dev

seed:
	cd backend && npm run prisma:seed

down:
	docker compose down

