package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"time"
)

type HTTPRequest struct {
	Method  string            `json:"method"`
	URL     string            `json:"url"`
	Headers map[string]string `json:"headers,omitempty"`
	Body    string            `json:"body,omitempty"`
}

type HTTPResponse struct {
	Status  int               `json:"status"`
	Headers map[string]string `json:"headers"`
	Body    string            `json:"body"`
}

func main() {
	raw, err := io.ReadAll(os.Stdin)
	if err != nil {
		fmt.Fprintf(os.Stderr, "failed to read stdin: %v\n", err)
		os.Exit(1)
	}

	var request HTTPRequest
	if err := json.Unmarshal(raw, &request); err != nil {
		fmt.Fprintf(os.Stderr, "failed to parse JSON: %v\n", err)
		os.Exit(1)
	}

	var bodyReader io.Reader
	method := strings.ToUpper(request.Method)
	if request.Body != "" && method != "GET" && method != "HEAD" {
		bodyReader = strings.NewReader(request.Body)
	}

	httpRequest, err := http.NewRequest(method, request.URL, bodyReader)
	if err != nil {
		fmt.Fprintf(os.Stderr, "failed to create request: %v\n", err)
		os.Exit(1)
	}

	for key, value := range request.Headers {
		httpRequest.Header.Set(key, value)
	}

	client := &http.Client{Timeout: 30 * time.Second}
	httpResponse, err := client.Do(httpRequest)
	if err != nil {
		fmt.Fprintf(os.Stderr, "request failed: %v\n", err)
		os.Exit(1)
	}
	defer httpResponse.Body.Close()

	responseBody, err := io.ReadAll(httpResponse.Body)
	if err != nil {
		fmt.Fprintf(os.Stderr, "failed to read response body: %v\n", err)
		os.Exit(1)
	}

	headers := make(map[string]string)
	for key := range httpResponse.Header {
		headers[strings.ToLower(key)] = httpResponse.Header.Get(key)
	}

	response := HTTPResponse{
		Status:  httpResponse.StatusCode,
		Headers: headers,
		Body:    string(responseBody),
	}

	output, err := json.Marshal(response)
	if err != nil {
		fmt.Fprintf(os.Stderr, "failed to marshal response: %v\n", err)
		os.Exit(1)
	}

	fmt.Print(string(output))
}
