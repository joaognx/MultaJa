# Dockerfile multi-stage único para todos os módulos Spring Boot.
# O docker-compose passa MODULE (ex.: :microservices:usuarios-service)
# e MODULE_DIR (ex.: microservices/usuarios-service).

FROM gradle:8.10.2-jdk17 AS build
WORKDIR /app
COPY . .
ARG MODULE
RUN gradle ${MODULE}:bootJar --no-daemon -x test

FROM eclipse-temurin:17-jre
WORKDIR /app
ARG MODULE_DIR
COPY --from=build /app/${MODULE_DIR}/build/libs/*.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
