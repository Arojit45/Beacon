# Step 1: Build the Gateway using Maven
FROM maven:3.8.5-openjdk-17 AS build
COPY . .
RUN mvn -B clean package -DskipTests

# Step 2: Run the Gateway application
FROM eclipse-temurin:17-jdk-jammy
COPY --from=build /target/*.jar app.jar

EXPOSE 8071
ENTRYPOINT ["java", "-jar", "/app.jar"]
