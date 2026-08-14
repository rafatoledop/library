# Etapa 1: Compilación y Pruebas
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /app

# Copiar archivos de Gradle para aprovechar la caché de capas
COPY gradlew .
COPY gradle gradle
COPY build.gradle settings.gradle ./

# Dar permisos de ejecución al wrapper de Gradle
RUN chmod +x gradlew

# Copiar código fuente
COPY src src

# Compilar y ejecutar pruebas automatizadas
RUN ./gradlew build --no-daemon

# Etapa 2: Imagen Ligera para Producción
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Crear usuario sin privilegios para mayor seguridad
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser:appgroup

# Copiar el archivo JAR generado desde la etapa de compilación
COPY --from=builder /app/build/libs/*.jar app.jar

# Puerto de la aplicación
EXPOSE 8080

# Ejecución de la aplicación Spring Boot
ENTRYPOINT ["java", "-jar", "app.jar"]