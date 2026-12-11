package bd.nothighor.web;

import bd.nothighor.security.AccessDeniedException;
import bd.nothighor.security.UnauthorizedException;
import bd.nothighor.service.JsonCodec;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Shared HTTP utilities for CORS handling, JSON body parsing, query parameters,
 * and consistent REST error mapping across controllers.
 */
public final class HttpJsonSupport {
    private HttpJsonSupport() {}

    @FunctionalInterface
    public interface ApiAction {
        ApiResponse run() throws Exception;
    }

    public record ApiResponse(int statusCode, Object body) {
        public static ApiResponse ok(Object body) {
            return new ApiResponse(200, body);
        }

        public static ApiResponse status(int code, Object body) {
            return new ApiResponse(code, body);
        }
    }

    public static final class HttpApiException extends RuntimeException {
        private final int statusCode;
        private final String errorCode;

        public HttpApiException(int statusCode, String errorCode, String message) {
            super(message);
            this.statusCode = statusCode;
            this.errorCode = errorCode;
        }

        public int getStatusCode() {
            return statusCode;
        }

        public String getErrorCode() {
            return errorCode;
        }
    }

    public static void handleJson(HttpExchange exchange, ApiAction action) throws IOException {
        addCorsHeaders(exchange);
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            exchange.close();
            return;
        }

        int status;
        String payload;
        try {
            ApiResponse res = action.run();
            status = res.statusCode();
            payload = JsonCodec.toJson(res.body());
        } catch (UnauthorizedException e) {
            status = 401;
            payload = errorPayload("UNAUTHORIZED", e.getMessage());
        } catch (AccessDeniedException e) {
            status = 403;
            payload = errorPayload("FORBIDDEN", e.getMessage());
        } catch (HttpApiException e) {
            status = e.getStatusCode();
            payload = errorPayload(e.getErrorCode(), e.getMessage());
        } catch (IllegalArgumentException e) {
            status = 400;
            payload = errorPayload("BAD_REQUEST", e.getMessage());
        } catch (Exception e) {
            status = 500;
            payload = errorPayload("INTERNAL_ERROR", e.getMessage() == null ? "Unexpected server error" : e.getMessage());
        }

        byte[] bytes = payload.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    public static void requireMethod(HttpExchange exchange, String expectedMethod) {
        if (!expectedMethod.equalsIgnoreCase(exchange.getRequestMethod())) {
            throw new HttpApiException(405, "METHOD_NOT_ALLOWED", "Expected HTTP " + expectedMethod);
        }
    }

    public static Map<String, Object> readJsonObject(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody()) {
            String raw = new String(is.readAllBytes(), StandardCharsets.UTF_8).trim();
            if (raw.isEmpty()) {
                return Map.of();
            }
            return JsonCodec.parseObject(raw);
        }
    }

    public static String extractBearerToken(HttpExchange exchange) {
        String header = exchange.getRequestHeaders().getFirst("Authorization");
        if (header == null || !header.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return null;
        }
        String token = header.substring(7).trim();
        return token.isEmpty() ? null : token;
    }

    public static String queryParam(HttpExchange exchange, String key) {
        String raw = exchange.getRequestURI().getRawQuery();
        if (raw == null) return null;
        for (String pair : raw.split("&")) {
            String[] kv = pair.split("=", 2);
            if (kv.length == 2 && kv[0].equals(key)) {
                return URLDecoder.decode(kv[1], StandardCharsets.UTF_8);
            }
        }
        return null;
    }

    private static void addCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Authorization, Content-Type");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS");
    }

    private static String errorPayload(String code, String message) {
        Map<String, Object> err = new LinkedHashMap<>();
        err.put("error", code);
        err.put("message", message);
        return JsonCodec.toJson(err);
    }
}
