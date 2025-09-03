# Auth Service Architecture Diagrams

## System Architecture Overview

```mermaid
graph TB
    subgraph "Client Applications"
        Web[Web App]
        Mobile[Mobile App]
        API[API Client]
    end

    subgraph "Load Balancer / Gateway"
        LB[Load Balancer]
    end

    subgraph "Auth Service"
        subgraph "Presentation Layer"
            Routes[Express Routes]
            Controllers[Controllers]
            Middleware[Middleware]
        end
        
        subgraph "Application Layer"
            DTOs[DTOs & Validators]
            UseCases[Use Cases]
        end
        
        subgraph "Domain Layer"
            Entities[Business Entities]
            Interfaces[Domain Interfaces]
            Rules[Business Rules]
        end
        
        subgraph "Infrastructure Layer"
            Services[External Services]
            Repos[Repositories]
            DB[Database Connection]
        end
    end

    subgraph "External Services"
        Firebase[Firebase Auth]
        Redis[Redis Cache]
        MongoDB[(MongoDB)]
        Mailjet[Mailjet Email]
    end

    Web --> LB
    Mobile --> LB
    API --> LB
    LB --> Routes
    Routes --> Controllers
    Controllers --> UseCases
    UseCases --> Services
    Services --> Firebase
    Services --> Redis
    Services --> MongoDB
    Services --> Mailjet
```

## Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant AuthService
    participant Firebase
    participant Redis
    participant MongoDB
    participant Email

    Note over Client,Email: User Registration Flow
    Client->>AuthService: POST /api/auth/register
    AuthService->>AuthService: Validate DTO
    AuthService->>Firebase: Create User
    Firebase-->>AuthService: User Created
    AuthService->>MongoDB: Store User Details
    AuthService->>Redis: Store Session Data
    AuthService->>Email: Send Verification Email
    AuthService-->>Client: 201 Created + Tokens

    Note over Client,Email: User Login Flow
    Client->>AuthService: POST /api/auth/login
    AuthService->>AuthService: Validate Credentials
    AuthService->>Firebase: Verify User
    Firebase-->>AuthService: User Verified
    AuthService->>Redis: Store Session
    AuthService-->>Client: 200 OK + Tokens

    Note over Client,Email: Protected Route Access
    Client->>AuthService: GET /api/protected (with token)
    AuthService->>Redis: Validate Token
    Redis-->>AuthService: Token Valid
    AuthService->>MongoDB: Get User Data
    AuthService-->>Client: 200 OK + Data
```

## Data Flow Architecture

```mermaid
flowchart TD
    A[HTTP Request] --> B{Request Type?}
    
    B -->|Public| C[Public Routes]
    B -->|Protected| D[Auth Middleware]
    
    C --> E[Controller]
    D --> F{Token Valid?}
    
    F -->|Yes| G[Controller]
    F -->|No| H[401 Unauthorized]
    
    E --> I[DTO Validation]
    G --> I
    
    I --> J{Validation Pass?}
    J -->|Yes| K[Use Case]
    J -->|No| L[400 Bad Request]
    
    K --> M[Domain Logic]
    M --> N[External Service Call]
    
    N --> O{Service Success?}
    O -->|Yes| P[Response]
    O -->|No| Q[Error Handler]
    
    P --> R[HTTP Response]
    Q --> R
```

## Error Handling Flow

```mermaid
flowchart TD
    A[Request] --> B[Middleware Chain]
    B --> C[Route Handler]
    C --> D{Error Occurs?}
    
    D -->|No| E[Success Response]
    D -->|Yes| F[Error Type?]
    
    F -->|Validation| G[400 Bad Request]
    F -->|Authentication| H[401 Unauthorized]
    F -->|Authorization| I[403 Forbidden]
    F -->|Not Found| J[404 Not Found]
    F -->|Server Error| K[500 Internal Error]
    
    G --> L[Error Response]
    H --> L
    I --> L
    J --> L
    K --> L
    
    L --> M[Log Error]
    M --> N[Client Response]
```

## Database Schema Overview

```mermaid
erDiagram
    USER {
        string uid PK
        string email UK
        string fullName
        boolean emailVerified
        string[] roles
        timestamp createdAt
        timestamp updatedAt
    }
    
    SESSION {
        string sessionId PK
        string userId FK
        string refreshToken
        timestamp expiresAt
        timestamp createdAt
    }
    
    PASSWORD_RESET {
        string token PK
        string userId FK
        timestamp expiresAt
        boolean used
        timestamp createdAt
    }
    
    USER ||--o{ SESSION : "has"
    USER ||--o{ PASSWORD_RESET : "requests"
```

## Service Dependencies

```mermaid
graph LR
    subgraph "Core Services"
        Auth[Auth Service]
        Config[Config Manager]
        Logger[Logger Service]
    end
    
    subgraph "External Dependencies"
        Firebase[Firebase Admin]
        Redis[Redis Client]
        MongoDB[MongoDB]
        Mailjet[Mailjet]
    end
    
    subgraph "Shared Libraries"
        Validation[Validation Lib]
        Email[Email Lib]
        Azure[Azure Lib]
    end
    
    Auth --> Config
    Auth --> Logger
    Auth --> Firebase
    Auth --> Redis
    Auth --> MongoDB
    Auth --> Mailjet
    Auth --> Validation
    Auth --> Email
    Auth --> Azure
```

## Deployment Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        subgraph "Load Balancer Layer"
            ALB[Application Load Balancer]
        end
        
        subgraph "Application Layer"
            Auth1[Auth Service Instance 1]
            Auth2[Auth Service Instance 2]
            Auth3[Auth Service Instance N]
        end
        
        subgraph "Data Layer"
            RedisCluster[Redis Cluster]
            MongoDBReplica[MongoDB Replica Set]
        end
        
        subgraph "External Services"
            FirebaseProd[Firebase Production]
            MailjetProd[Mailjet Production]
        end
    end
    
    subgraph "Monitoring & Logging"
        CloudWatch[CloudWatch]
        XRay[X-Ray Tracing]
        Logs[Centralized Logs]
    end
    
    ALB --> Auth1
    ALB --> Auth2
    ALB --> Auth3
    
    Auth1 --> RedisCluster
    Auth2 --> RedisCluster
    Auth3 --> RedisCluster
    
    Auth1 --> MongoDBReplica
    Auth2 --> MongoDBReplica
    Auth3 --> MongoDBReplica
    
    Auth1 --> FirebaseProd
    Auth2 --> FirebaseProd
    Auth3 --> FirebaseProd
    
    Auth1 --> CloudWatch
    Auth2 --> CloudWatch
    Auth3 --> CloudWatch
```

## Security Architecture

```mermaid
graph TB
    subgraph "Security Layers"
        subgraph "Network Security"
            VPC[VPC]
            SecurityGroups[Security Groups]
            NACL[NACL]
        end
        
        subgraph "Application Security"
            HTTPS[HTTPS/TLS]
            CORS[CORS Policy]
            RateLimit[Rate Limiting]
        end
        
        subgraph "Authentication Security"
            JWT[JWT Tokens]
            RefreshTokens[Refresh Token Rotation]
            SessionMgmt[Session Management]
        end
        
        subgraph "Data Security"
            Encryption[Data Encryption]
            Validation[Input Validation]
            Sanitization[Data Sanitization]
        end
    end
    
    VPC --> SecurityGroups
    SecurityGroups --> NACL
    
    HTTPS --> CORS
    CORS --> RateLimit
    
    JWT --> RefreshTokens
    RefreshTokens --> SessionMgmt
    
    Encryption --> Validation
    Validation --> Sanitization
```

## Performance Monitoring

```mermaid
graph LR
    subgraph "Metrics Collection"
        ResponseTime[Response Time]
        Throughput[Throughput]
        ErrorRate[Error Rate]
        ResourceUsage[Resource Usage]
    end
    
    subgraph "Monitoring Tools"
        Prometheus[Prometheus]
        Grafana[Grafana]
        AlertManager[Alert Manager]
    end
    
    subgraph "Observability"
        Logs[Structured Logs]
        Traces[Distributed Traces]
        Metrics[Custom Metrics]
    end
    
    ResponseTime --> Prometheus
    Throughput --> Prometheus
    ErrorRate --> Prometheus
    ResourceUsage --> Prometheus
    
    Prometheus --> Grafana
    Prometheus --> AlertManager
    
    Logs --> Metrics
    Traces --> Metrics
```

## Configuration Management

```mermaid
graph TD
    A[Environment Variables] --> B[Config Manager]
    B --> C{Environment Type?}
    
    C -->|Development| D[Dev Config]
    C -->|Staging| E[Staging Config]
    C -->|Production| F[Production Config]
    
    D --> G[Local Services]
    E --> H[Staging Services]
    F --> I[Production Services]
    
    G --> J[Config Validation]
    H --> J
    I --> J
    
    J --> K{Valid Config?}
    K -->|Yes| L[Service Startup]
    K -->|No| M[Configuration Error]
```

## Testing Strategy

```mermaid
graph TB
    subgraph "Testing Pyramid"
        subgraph "Unit Tests"
            UT1[Controller Tests]
            UT2[Service Tests]
            UT3[Validator Tests]
        end
        
        subgraph "Integration Tests"
            IT1[API Tests]
            IT2[Database Tests]
            IT3[External Service Tests]
        end
        
        subgraph "End-to-End Tests"
            E2E1[Full User Flows]
            E2E2[Cross-Service Tests]
        end
    end
    
    subgraph "Test Tools"
        Jest[Jest Framework]
        Supertest[Supertest]
        TestContainers[Test Containers]
    end
    
    UT1 --> Jest
    UT2 --> Jest
    UT3 --> Jest
    
    IT1 --> Supertest
    IT2 --> TestContainers
    IT3 --> TestContainers
    
    E2E1 --> Jest
    E2E2 --> Jest
```
