# Step 1: Build the Gateway using Maven
FROM maven:3.8.5-openjdk-17 AS build

WORKDIR /app

# Copy only the pom.xml first to cache dependencies
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy the rest of the source code and build
COPY src ./src
RUN mvn -B clean package -DskipTests

# Step 2: Run the Gateway application
FROM eclipse-temurin:17-jdk-jammy
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8071
ENTRYPOINT ["java", "-jar", "app.jar"]
