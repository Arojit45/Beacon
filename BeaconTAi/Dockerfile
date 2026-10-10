# Step 1: Compile dependencies using Maven
FROM maven:3.8.5-openjdk-17 AS build
COPY . .
RUN mvn clean package -Dmaven.test.skip=true

# Step 2: Runtime image configuration
FROM eclipse-temurin:17-jdk-jammy
COPY --from=build /target/*.jar app.jar

EXPOSE 8082
ENTRYPOINT ["java", "-jar", "/app.jar"]
