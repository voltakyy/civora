FROM golang:1.27-alpine AS builder
WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /civora-api ./cmd/server

FROM alpine:3.21
RUN apk add --no-cache ca-certificates tzdata
WORKDIR /app
RUN mkdir -p /app/data/uploads

COPY --from=builder /civora-api /app/civora-api
EXPOSE 8080
CMD ["/app/civora-api"]
