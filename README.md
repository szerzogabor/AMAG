# AMAG - AI Mobile App Generator

A Spring Boot application that generates and manages mobile application codebases using Google Gemini AI from a single prompt.

## Overview

AMAG takes a natural language description of a mobile application and uses Google Gemini to:

- **Generate** a complete mobile app codebase from a single prompt
- **Fix bugs** in existing mobile app projects
- **Add features** to existing codebases based on natural language descriptions

## Tech Stack

- **Backend:** Spring Boot 3 (Java 21)
- **AI Engine:** Google Gemini API
- **Build Tool:** Gradle
- **Database:** PostgreSQL (project metadata and history)

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌───────────────┐
│   REST API   │────▶│  Generation  │────▶│ Google Gemini │
│  Controller  │     │   Service    │     │     API       │
└─────────────┘     └──────────────┘     └───────────────┘
                           │
                    ┌──────┴──────┐
                    │  Project    │
                    │  Manager    │
                    └──────┬──────┘
                           │
                    ┌──────┴──────┐
                    │  File       │
                    │  System     │
                    └─────────────┘
```

## Planned Features

- [ ] Project scaffolding from a single prompt (Android / Flutter / React Native)
- [ ] Iterative feature addition via follow-up prompts
- [ ] Bug fix suggestions with automatic code patching
- [ ] Project history and version tracking
- [ ] Downloadable project archives (ZIP)
- [ ] Streaming generation progress via SSE

## Getting Started

### Prerequisites

- Java 21+
- Gradle 8+
- PostgreSQL
- Google Gemini API key

### Configuration

Set the following environment variables or add them to `application.yml`:

```yaml
gemini:
  api-key: ${GEMINI_API_KEY}

spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/amag
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
```

### Run

```bash
./gradlew bootRun
```

## API (Planned)

| Method | Endpoint                          | Description                        |
|--------|-----------------------------------|------------------------------------|
| POST   | `/api/projects`                   | Generate a new project from prompt |
| GET    | `/api/projects/{id}`              | Get project details                |
| POST   | `/api/projects/{id}/features`     | Add a feature to existing project  |
| POST   | `/api/projects/{id}/fix`          | Fix a bug in existing project      |
| GET    | `/api/projects/{id}/download`     | Download project as ZIP            |

## License

MIT
