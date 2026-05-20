# Library Management System

This project is a microservices-based Library Management System built with Spring Boot, PostgreSQL, Docker Compose, an API Gateway, Eureka service discovery, Kafka, and a React frontend.

## Architecture

The backend is split into independent services:

- `auth-service`: user registration, login, roles, and JWT authentication.
- `catalog-service`: books, authors, genres, availability, and stock updates.
- `borrow-service`: borrowing, returning, renewing, and overdue loan logic.
- `fines-service`: issuing and paying fines.
- `purchase-service`: purchase orders for books.
- `notification-service`: stores and exposes user notifications.
- `api-gateway`: single entry point for frontend/API traffic.
- `eureka-server`: service registry.

Each service runs in its own Docker container and has its own PostgreSQL database in `docker-compose.yml`.

## Communication Style

The project uses two communication styles:

- REST/OpenFeign for operations that need an immediate answer.
- Kafka for asynchronous events after something important happens.

REST is still used for logic like checking book availability or updating stock because those operations must happen immediately during borrowing or purchasing.

Kafka is used for notification events because notifications are background reactions. The main business action should not depend on `notification-service` being available at that exact moment.

## Kafka Events

All notification-related events are published to the Kafka topic:

```text
library.notifications
```

Implemented event flows:

| Event Type | Producer | Consumer | Purpose |
|---|---|---|---|
| `BORROW_CONFIRMED` | `borrow-service` | `notification-service` | Notify a user after borrowing a book |
| `RETURN_CONFIRMED` | `borrow-service` | `notification-service` | Notify a user after returning a book |
| `FINE_ISSUED` | `fines-service` | `notification-service` | Notify a user when a fine is issued |
| `FINE_PAID` | `fines-service` | `notification-service` | Notify a user when a fine is paid |
| `PURCHASE_CONFIRMED` | `purchase-service` | `notification-service` | Notify a user after creating a purchase order |

The shared Kafka message class is:

```text
common/src/main/java/com/library/common/event/NotificationEvent.java
```

## Why Kafka Fits Here

Kafka decouples the service that performs the action from the service that reacts to it.

Example:

```text
borrow-service publishes BORROW_CONFIRMED
notification-service consumes BORROW_CONFIRMED and saves a notification
```

This is better than making `borrow-service` directly call `notification-service`, because the borrow action can complete even if notification processing is delayed.
