# Trading Orders Application

A distributed trading order processing system built with Node.js, Rust, RabbitMQ, and Nginx. The application handles trade orders through an architecture with load balancing and asynchronous message processing.

## Architecture Overview

The application consists of the following components:

- **3 Node.js Trade Servers** (`trade-app-1`, `trade-app-2`, `trade-app-3`): Handle incoming trade requests via REST API
- **1 Rust Processing Server**: Consumes trades from RabbitMQ and processes them asynchronously
- **1 Node.js Result Server** (`trade-app-result`): Consumes processed trade results from RabbitMQ
- **Nginx Load Balancer**: Distributes incoming requests across the three trade servers
- **RabbitMQ**: Message broker for asynchronous trade processing

### Request Flow

```
Client Request → Nginx → Node.js Trade Server → RabbitMQ "trades" Queue → Rust Processing Server → RabbitMQ "trades_results" Queue → Node.js Result Server
```

## Prerequisites

- **Docker**
- **Docker Compose**
- **Node.js**

## Project Structure

```
.
├── docker/
│   └── docker-compose.yml
├── nginx/
│   └── nginx.conf
├── node-server/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── config/
│       │   └── rabbit.js
│       ├── controllers/
│       │   └── trade.js
│       ├── middleware/
│       │   └── trade.js
│       ├── routes/
│       │   └── routes.js
│       └── services/
│           └── trade.js
├── node-server-2/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── app.js
│       └── config/
│           └── rabbit.js
├── rust-server/
│   ├── Dockerfile
│   ├── Cargo.toml
│   └── src/
│       └── main.rs
└── test/
    └── load-test.js
```

## Getting Started

### 1. Start the Application

Navigate to the `docker` directory and start all services using Docker Compose:

```bash
cd docker
docker-compose up --build
```

This command will:
- Build all Docker images
- Start RabbitMQ with management
- Start 3 Node.js trade servers
- Start the Rust processing server
- Start the Node.js result server
- Start Nginx load balancer

### 2. Verify Services are Running

Check that all containers are running:

```bash
docker-compose ps
```

You should see all 7 services running:
- `trade-app-1`
- `trade-app-2`
- `trade-app-3`
- `rust-server`
- `trade-app-result`
- `trade-app-nginx`
- `rabbitmq-trade-app`

### 3. Access Services

- **API Endpoint** (via Nginx): `http://localhost:8080`
- **RabbitMQ Management UI**: `http://localhost:15672`
  - Username: `guest`
  - Password: `guest`

## API Endpoints

### Health Check

```bash
GET http://localhost:8080/api/health
```

Returns the health status of the trade application.

### Create Trade Order

```bash
POST http://localhost:8080/api/trade
Content-Type: application/json

{
  "userId": 123,
  "symbol": "XAU_BTC",
  "side": "BUY",
  "quantity": 1.5
}
```

### Get Trades

```bash
GET http://localhost:8080/api/trades
```

Returns a list of all trades stored in the trade server's memory.

## Running Load Tests

The application includes a load testing script to simulate multiple trade requests.

### Run Load Test

```bash
cd test
node load-test.js
```

The load test will:
- Send 1000 trade requests to the API
- Use random symbols (XAU_BTC, SPX_BTC, USO_BTC)
- Use random sides (BUY, SELL)
- Display total execution time and request count

**Note:** Make sure all Docker services are running before executing the load test.

### Customizing Load Test

Edit `test/load-test.js` to modify:
- `TOTAL_REQUESTS`: Number of requests to send (default: 1000)
- `API_URL`: API endpoint URL (default: `http://localhost:8080/api/trade`)
- `SYMBOLS`: Available trading symbols
- `SIDES`: Available order sides