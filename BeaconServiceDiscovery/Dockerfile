# Step 1: Build the Eureka Server using Maven
FROM maven:3.8.5-openjdk-17 AS build
COPY . .
RUN mvn clean package -DskipTests

# Step 2: Run the Eureka Server
FROM eclipse-temurin:17-jdk-jammy
COPY --from=build /target/*.jar app.jar

# Explicitly match your application.yml port
EXPOSE 8070

# Inject properties dynamically at runtime using Java system flags
ENTRYPOINT ["java", "-Deureka.instance.hostname=${EUREKA_HOSTNAME}", "-jar", "/app.jar"]
