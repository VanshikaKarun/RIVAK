# Backend image for hosting (Render has no built-in Java runtime).
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY . .
# fix Windows line endings and the missing execute bit on the wrapper script
RUN sed -i 's/\r$//' gradlew && chmod +x gradlew && ./gradlew bootJar --no-daemon

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system rivak
COPY --from=build /app/build/libs/*.jar app.jar
USER rivak
# fit inside a 512 MB instance; real photos go to Cloudinary, this folder is only a fallback
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60 -XX:+UseSerialGC" RIVAK_UPLOAD_DIR=/tmp/uploads
ENTRYPOINT ["java", "-jar", "app.jar"]
