# Trainer architecture

```mermaid
flowchart LR
  U[Student] --> V[React app on Vercel]
  V -->|/api/v1| S[Express on Render]
  S --> A[auth] & T[tutor] & P[photo solver] & Y[study: notes, quiz, lessons] & Q[papers]
  A & T & Y & Q --> M[(MongoDB Atlas)]
  T & P & Y --> G[Groq]
```
