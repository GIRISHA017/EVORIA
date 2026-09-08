# Multi-stage Dockerfile for EVORIA Spring Boot Backend on Render
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app

# Copy Maven pom.xml and backend source
COPY backend/pom.xml .
COPY backend/src ./src

# Build the Spring Boot JAR
RUN mvn clean package -DskipTests

# Stage 2: Lightweight runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copy the built jar
COPY --from=build /app/target/*.jar app.jar

# Render assigns a dynamic port via $PORT (defaults to 8080)
EXPOSE 8080

# Launch the application
ENTRYPOINT ["java", "-jar", "app.jar"]
