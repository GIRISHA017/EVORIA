# Multi-stage Dockerfile for EVORIA Spring Boot Backend on Render
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app

# Copy Maven pom.xml and backend source
COPY backend/pom.xml .
COPY backend/src ./src

# Build the Spring Boot JAR
RUN mvn clean package -DskipTests

# Stage 2: Production runtime with Temurin 21 JRE
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app

# Copy the built jar from build stage
COPY --from=build /app/target/*.jar app.jar

# Render assigns a dynamic port via $PORT
ENV PORT=8080
EXPOSE 8080

# Launch Spring Boot with dynamic port binding for Render
ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]
