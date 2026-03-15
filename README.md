# Vacation Planner

A modern, fast, and fully containerized web application to plan your yearly vacations and non-working days. With a sleek glassmorphism UI, it allows you to visualize your year at a glance, mark vacation days (which deduct from your configured total), and non-working days (which do not).

All data stays local and can be effortlessly exported or imported as a JSON file, ensuring privacy and portability.

## Features
- **Yearly Overview**: View your full year in an elegant grid layout.
- **Monthly Details**: Interactive daily selection to mark specific dates.
- **Vacation Tracking**: Automatically calculates your remaining available days.
- **Data Portability**: Export and import your plans directly to/from your local drive (using the modern File System Access API when supported).
- **Fully Local**: No databases, no external servers, no logins required. Your privacy is guaranteed.
- **Container Ready**: Easily deploy anywhere using Docker.

## Running the Application Locally without Containers
Since it is a pure HTML, CSS, and JavaScript application, you can simply open the `index.html` file in your preferred web browser, or serve it using any simple HTTP server:

```bash
# Example using Python:
python3 -m http.server 8000
```
Then visit `http://localhost:8000` in your browser.

---

## Container Deployment Guide

This app is designed to be easily packaged and distributed via containers.

### 1. Building the Image

You can build the Docker image using Docker. 

First, ensure you have a standard `Dockerfile` in the root of the project. If you don't have one, create a file named `Dockerfile` with the following content:
```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
```

```bash
docker build -t your-dockerhub-username/vacation-planner:latest .
```

### 2. Pushing to Docker Hub

In order to share your application so anyone can download it, you need to push it to a registry like Docker Hub.

1. Log in to your Docker Hub account:
   ```bash
   docker login
   ```
2. Push the tagged image:
   ```bash
   docker push your-dockerhub-username/vacation-planner:latest
   ```

### 3. Downloading and Running the Image

Once the image is hosted on Docker Hub, anyone can download and run it with a single command on any machine.

```bash
# Download the image
docker pull your-dockerhub-username/vacation-planner:latest

# Run the container on port 8080
docker run -d -p 8080:80 --name my-vacation-planner your-dockerhub-username/vacation-planner:latest
```

Once running, simply open your browser and navigate to `http://localhost:8080`.

## License
MIT License. Free to use, modify, and distribute.
