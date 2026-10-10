# Step 1: Build the microservice using Maven
FROM maven:3.8.5-openjdk-17 AS build
COPY . .
RUN mvn clean package -Dmaven.test.skip=true

# Step 2: Create the runtime production container
FROM eclipse-temurin:17-jdk-jammy
COPY --from=build /target/*.jar app.jar

# Expose Render's default web service routing port
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app.jar"]
