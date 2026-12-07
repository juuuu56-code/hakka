services:
  - type: web
    name: hakka-spark
    runtime: node
    plan: free
    region: singapore
    buildCommand: npm ci --include=dev && npx prisma generate && npm run build
    startCommand: npm run db:deploy && npm start
    healthCheckPath: /api/health
    envVars:
      - key: DATABASE_URL
        fromDatabase:
          name: hakka-spark-db
          property: connectionString

databases:
  - name: hakka-spark-db
    databaseName: hakka_spark
    region: singapore
    plan: free
    ipAllowList: []
